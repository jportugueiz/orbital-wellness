package studio.orbital.wellness.beta;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.net.Uri;
import android.content.Intent;
import android.view.*;
import android.hardware.*;
import org.json.JSONArray;
import java.io.*;
import java.util.*;

public final class WellnessActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView view;
    private View full;
    private WebChromeClient.CustomViewCallback exitFull;
    private ValueCallback<Uri[]> files;
    private SensorManager sensors;
    private Sensor rotation;
    private boolean tracking, resumed;
    private float declination;
    private long lastSample;
    private final SensorEventListener skyListener = new SensorEventListener(){
        @Override public void onAccuracyChanged(Sensor s,int accuracy){}
        @Override public void onSensorChanged(SensorEvent e){
            if(!tracking || !resumed || e.timestamp-lastSample<33000000L)return;
            lastSample=e.timestamp;
            float[] q=new float[4];
            SensorManager.getQuaternionFromVector(q,e.values);
            for(float value:q)if(!Float.isFinite(value))return;
            int angle=getWindowManager().getDefaultDisplay().getRotation()*90;
            String data="{q:["+q[1]+","+q[2]+","+q[3]+","+q[0]+"],declinacion:"+declination+",angulo:"+angle+",precision:"+e.accuracy+"}";
            view.evaluateJavascript("(()=>{let f=document.querySelector('#zonaInterior iframe:not([data-saliendo])');if(f && f.contentWindow.location.hash==='#universo')f.contentWindow.dispatchEvent(new f.contentWindow.CustomEvent('orbital-orientacion-android',{detail:"+data+"}));})()",null);
        }
    };
    private boolean startCompass(){
        return resumed && rotation!=null && sensors.registerListener(skyListener,rotation,SensorManager.SENSOR_DELAY_GAME);
    }
    private void stopCompass(){tracking=false;if(sensors!=null)sensors.unregisterListener(skyListener);}
    private static String mime(String path) {
        String ext = path.substring(path.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
        if ("js".equals(ext)||"mjs".equals(ext)) return "application/javascript";
        if ("wasm".equals(ext)) return "application/wasm";
        if ("json".equals(ext)) return "application/json";
        if ("ogg".equals(ext)) return "audio/ogg";
        if ("mp3".equals(ext)) return "audio/mpeg";
        String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return type==null?"application/octet-stream":type;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled(getIntent().getBooleanExtra("orbital_qa",false)
            && android.provider.Settings.Global.getInt(getContentResolver(),"adb_enabled",0)==1);
        view=new WebView(this);
        sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
        rotation=sensors==null?null:sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        view.getSettings().setUserAgentString(view.getSettings().getUserAgentString()+" OrbitalWellnessAndroid/1");
        view.setBackgroundColor(0xff101922);
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setAllowFileAccess(false);
        view.getSettings().setAllowContentAccess(false);
        view.getSettings().setMediaPlaybackRequiresUserGesture(false);
        view.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req) {
                Uri uri=req.getUrl(); String path=uri.getPath();
                if(!HOST.equals(uri.getHost())||!"https".equals(uri.getScheme())) return null;
                if(path!=null&&!path.contains("..")&&(path.startsWith("/wellness-diseno-producto/")||path.startsWith("/musica-healing/")||path.startsWith("/prototipos/"))) {
                    try { return new WebResourceResponse(mime(path),null,getAssets().open(path.substring(1))); }
                    catch(IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","utf-8",404,"Not Found",Collections.emptyMap(),null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req) {
                return !HOST.equals(req.getUrl().getHost()) || !"https".equals(req.getUrl().getScheme());
            }
        });
        view.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsPrompt(WebView w,String url,String message,String value,JsPromptResult result){
                if(!message.startsWith("orbital-orientacion:"))return super.onJsPrompt(w,url,message,value,result);
                Uri src=Uri.parse(url);
                boolean allowed="https".equals(src.getScheme()) && HOST.equals(src.getHost()) && src.getPort()==-1 && "/wellness-diseno-producto/practica.html".equals(src.getPath());
                if(!allowed){result.confirm("0");return true;}
                if(message.equals("orbital-orientacion:desactivar")){stopCompass();result.confirm("1");return true;}
                if(!message.equals("orbital-orientacion:activar")){result.confirm("0");return true;}
                try{
                    JSONArray coords=new JSONArray(value);
                    double lat=coords.getDouble(0),lon=coords.getDouble(1);
                    if(!Double.isFinite(lat)||!Double.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new IllegalArgumentException();
                    stopCompass();
                    declination=new GeomagneticField((float)lat,(float)lon,0,System.currentTimeMillis()).getDeclination();
                    lastSample=0;tracking=startCompass();result.confirm(tracking?"1":"0");
                }catch(Exception invalid){result.confirm("0");}
                return true;
            }
            @Override public void onShowCustomView(View v,CustomViewCallback callback){
                if(full!=null){callback.onCustomViewHidden();return;}
                full=v;exitFull=callback;
                ((ViewGroup)getWindow().getDecorView()).addView(v,new ViewGroup.LayoutParams(-1,-1));
                v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }
            @Override public void onHideCustomView(){if(full!=null){((ViewGroup)full.getParent()).removeView(full);full=null;exitFull.onCustomViewHidden();}}
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(files!=null)files.onReceiveValue(null);
                files=cb;try{startActivityForResult(params.createIntent(),17);return true;}catch(android.content.ActivityNotFoundException e){files=null;return false;}
            }
        });
        setContentView(view);view.loadUrl("https://"+HOST+"/wellness-diseno-producto/index.html");
    }
    @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req==17&&files!=null){files.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));files=null;}}
    @Override public void onBackPressed(){if(full!=null)view.getWebChromeClient().onHideCustomView();else if(view.canGoBack())view.goBack();else super.onBackPressed();}
    @Override protected void onPause(){resumed=false;if(sensors!=null)sensors.unregisterListener(skyListener);view.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();resumed=true;view.onResume();if(tracking)tracking=startCompass();}
    @Override protected void onDestroy(){stopCompass();view.destroy();super.onDestroy();}
}
