/* Musique de secours de la BD de Lany : ballade originale au piano, « vent dans les feuilles », rendue hors ligne (OfflineAudioContext) puis encodée en MP3.
   La musique principale est la vidéo YouTube choisie par Henri (piano « L'air du vent »), lue par un lecteur caché.
   Ce morceau-ci est une composition entièrement originale, dans la même ambiance (piano, cordes douces, carillon de vent).
   Lancer : node rendre.js musique.wav                (version BD)
            node rendre.js connexion.wav connexion     (page de connexion) */
async function rendre(mode){
  var SR=44100, NOTES={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function hz(n){ var m=n.match(/^([A-G])(#?)(\d)$/); return 440*Math.pow(2,(NOTES[m[1]]+(m[2]?1:0)+12*(+m[3]+1)-69)/12); }
  // Mélodies originales (temps en noires, mesure à 4 temps), mi mineur / sol majeur
  var A=[['B4',1],['E5',1.5],['D5',.5],['B4',1], ['C5',.5],['B4',.5],['A4',1],['G4',2],
         ['A4',1],['B4',.5],['D5',.5],['E5',2], ['D5',1],['B4',1],['A4',2],
         ['B4',1],['E5',1.5],['F#5',.5],['G5',1], ['F#5',.5],['E5',.5],['D5',1],['B4',2],
         ['C5',1],['B4',.5],['A4',.5],['G4',1],['A4',1], ['E4',3],[null,1]];
  var ACC_A=['Em','C','Am','D','Em','Bm','C','Em'];
  var B=[['G5',1.5],['F#5',.5],['E5',1],['D5',1], ['E5',2],['B4',2],
         ['C5',1],['D5',1],['E5',1],['G5',1], ['F#5',3],[null,1],
         ['G5',1],['A5',1],['B5',1.5],['A5',.5], ['G5',1],['E5',1],['D5',2],
         ['C5',1],['D5',.5],['E5',.5],['D5',1],['B4',1], ['B4',3],[null,1]];
  var ACC_B=['C','G','Am','D','Em','C','Am','B'];
  var INTRO=[[null,16]], ACC_INTRO=['Em','C','G','D'];
  var OUTRO=[['B4',1],['G4',1],['A4',1],['F#4',1], ['E4',4]], ACC_OUTRO=['C','Em'];
  var CH={Em:['E3','G3','B3'],C:['C3','E3','G3'],G:['G2','B2','D3'],D:['D3','F#3','A3'],Am:['A2','C3','E3'],Bm:['B2','D3','F#3'],B:['B2','D#3','F#3']};
  var ARP={Em:['E2','B2','E3','G3','B3','G3','E3','B2'],C:['C2','G2','C3','E3','G3','E3','C3','G2'],G:['G1','D2','G2','B2','D3','B2','G2','D2'],
           D:['D2','A2','D3','F#3','A3','F#3','D3','A2'],Am:['A1','E2','A2','C3','E3','C3','A2','E2'],Bm:['B1','F#2','B2','D3','F#3','D3','B2','F#2'],B:['B1','F#2','B2','D#3','F#3','D#3','B2','F#2']};
  // [mélodie, accords, octave mélodie (0 = rien), cordes, carillon au début]
  var SECTIONS = mode==='connexion'
    ? [[INTRO,ACC_INTRO,0,0,1],[A,ACC_A,1,1,0],[OUTRO,ACC_OUTRO,1,1,1]]
    : [[INTRO,ACC_INTRO,0,0,1],[A,ACC_A,1,0,0],[B,ACC_B,1,1,1],[A,ACC_A,2,1,0],[B,ACC_B,2,1,1],[OUTRO,ACC_OUTRO,1,1,1]];
  var TEMPO=72, BT=60/TEMPO, evs=[], T=0;
  SECTIONS.forEach(function(S){
    var mel=S[0],acc=S[1],t=0;
    if(S[4]) evs.push({t:T,type:'carillon'});
    mel.forEach(function(n){ if(n[0]&&S[2]){ var f=hz(n[0]); evs.push({t:T+t*BT,type:'piano',f:f,v:.55,d:n[1]*BT});
      if(S[2]===2) evs.push({t:T+t*BT+.01,type:'piano',f:f/2,v:.25,d:n[1]*BT}); } t+=n[1]; });
    acc.forEach(function(a,i){ var tb=T+i*4*BT;
      ARP[a].forEach(function(n,k){ evs.push({t:tb+k*.5*BT,type:'piano',f:hz(n),v:k===0?.32:.17,d:BT*1.5}); });
      if(S[3]) evs.push({t:tb,type:'cordes',n:CH[a],d:4*BT});
    });
    T+=Math.max(t,acc.length*4)*BT;
  });
  var DUREE=T+4;
  var ctx=new OfflineAudioContext(2,Math.ceil(DUREE*SR),SR);
  var maitre=ctx.createGain(); maitre.gain.value=.85; var comp=ctx.createDynamicsCompressor(); maitre.connect(comp); comp.connect(ctx.destination);
  var rl=SR*3, rb=ctx.createBuffer(2,rl,SR); for(var c=0;c<2;c++){ var d=rb.getChannelData(c); for(var i=0;i<rl;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/rl,2.6); }
  var rev=ctx.createConvolver(); rev.buffer=rb; var rg=ctx.createGain(); rg.gain.value=.5; rev.connect(rg); rg.connect(maitre);
  function sortie(n,pan){ var p=ctx.createStereoPanner(); p.pan.value=pan||0; n.connect(p); p.connect(maitre); p.connect(rev); }
  function piano(f,t,v,d){ // piano : partiels légèrement inharmoniques, décroissance plus rapide dans l'aigu
    var pan=Math.max(-.5,Math.min(.5,(Math.log2(f/260))*.25)), g=ctx.createGain(); sortie(g,pan);
    var fin=t+Math.max(1.2,d)+1.6;
    [[1,1],[2,.45],[3,.2],[4,.12],[5,.06]].forEach(function(p,k){ var o=ctx.createOscillator(),gg=ctx.createGain();
      o.frequency.value=f*p[0]*(1+.0004*p[0]*p[0]); o.detune.value=k?0:(Math.random()*4-2);
      var tau=(1.8/(1+k*.9))*Math.min(1.6,Math.pow(440/f,.35));
      gg.gain.setValueAtTime(.0001,t); gg.gain.exponentialRampToValueAtTime(p[1]*v*.16,t+.006);
      gg.gain.setTargetAtTime(0,t+.006,tau); gg.gain.setTargetAtTime(0,t+d+.05,.25);
      o.connect(gg); gg.connect(g); o.start(t); o.stop(fin); }); }
  function cordes(notes,t,d){ notes.forEach(function(n){ [hz(n),hz(n)*2].forEach(function(f,j){ var o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
    o.type='sawtooth'; o.frequency.value=f; o.detune.value=Math.random()*12-6; lp.type='lowpass'; lp.frequency.value=1100;
    o.connect(lp); lp.connect(g); sortie(g,j?.4:-.4);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.007,t+1.2); g.gain.setValueAtTime(.007,t+d-.2); g.gain.exponentialRampToValueAtTime(.0001,t+d+.6); o.start(t); o.stop(t+d+.7); }); }); }
  function carillon(t){ ['E6','B6','G6','D7','F#6','B6','E7'].forEach(function(n,i){ var o=ctx.createOscillator(),g=ctx.createGain(),tt=t+i*.17+Math.random()*.05;
    o.type='sine'; o.frequency.value=hz(n); g.gain.setValueAtTime(.0001,tt); g.gain.exponentialRampToValueAtTime(.035,tt+.005); g.gain.exponentialRampToValueAtTime(.0001,tt+2.4);
    o.connect(g); sortie(g,(i%2?.6:-.6)); o.start(tt); o.stop(tt+2.5); }); }
  evs.forEach(function(e){
    if(e.type==='piano') piano(e.f,e.t,e.v,e.d);
    else if(e.type==='cordes') cordes(e.n,e.t,e.d);
    else if(e.type==='carillon') carillon(e.t);
  });
  var buf=await ctx.startRendering(), L=buf.getChannelData(0), R=buf.getChannelData(1), n=L.length, pk=0;
  for(var i=0;i<n;i++) pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
  var k=.89/pk, out=new Int16Array(n*2), fo=SR*2.5;
  for(var i=0;i<n;i++){ var fd=i>n-fo?(n-i)/fo:1, fi=Math.min(1,i/(SR*.05)); out[2*i]=L[i]*k*fd*fi*32767; out[2*i+1]=R[i]*k*fd*fi*32767; }
  var u8=new Uint8Array(out.buffer), s=''; for(var i=0;i<u8.length;i+=32768) s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));
  return {b64:btoa(s),duree:DUREE};
}
