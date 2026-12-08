(function(){
MOVIMIENTO.config({base:"",musica:"propia",cargar:()=>lsGet().movimiento,guardar:d=>localStorage.setItem(localKey+route,JSON.stringify({movimiento:d})),clips:{Inhala:"voz/C02.mp3",Exhala:"voz/C06.mp3"},conversar:ask,alCerrar:()=>location.assign("../../extras.html")});
MOVIMIENTO.abrir({});
})();