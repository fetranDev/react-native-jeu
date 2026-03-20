// COLLECT EM ALL!
// Placez des paires de points numérotés, puis "RELIER" connecte tout via BFS
// sans croisement, avec des lignes droites orthogonales.

import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Dimensions, ScrollView } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText, G } from 'react-native-svg';

// ── Constantes ────────────────────────────────────────────────────────────────
const { width: SW } = Dimensions.get('window');
const GRID   = 10;
const CELL   = Math.floor(Math.min(SW - 24, 380) / GRID);
const BPX    = CELL * GRID;
const MAX_P  = 8;
const half   = CELL / 2;
const K      = (x,y) => `${x},${y}`;
const pcx    = gx => gx * CELL + half;
const pcy    = gy => gy * CELL + half;

const PAL = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e67e22','#e91e63'];

// ── BFS : chemin le plus court sans croiser les cellules bloquées ─────────────
function bfs(x1,y1,x2,y2,blocked) {
  const q=[{x:x1,y:y1,path:[{x:x1,y:y1}]}], vis=new Set([K(x1,y1)]);
  while(q.length) {
    const {x,y,path}=q.shift();
    if(x===x2&&y===y2) return path;
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      const nx=x+dx,ny=y+dy,nk=K(nx,ny);
      if(nx<0||nx>=GRID||ny<0||ny>=GRID||vis.has(nk)) continue;
      if(blocked.has(nk)&&!(nx===x2&&ny===y2)) continue;
      vis.add(nk); q.push({x:nx,y:ny,path:[...path,{x:nx,y:ny}]});
    }
  }
  return null;
}

// ── Connecte toutes les paires (les plus courtes d'abord) ────────────────────
function connectAll(pairs) {
  const blocked=new Set();
  pairs.forEach(p=>{ blocked.add(K(p.x1,p.y1)); blocked.add(K(p.x2,p.y2)); });
  const sorted=[...pairs].sort((a,b)=>
    (Math.abs(a.x2-a.x1)+Math.abs(a.y2-a.y1))-(Math.abs(b.x2-b.x1)+Math.abs(b.y2-b.y1)));
  return sorted.map(pair=>{
    blocked.delete(K(pair.x1,pair.y1)); blocked.delete(K(pair.x2,pair.y2));
    const path=bfs(pair.x1,pair.y1,pair.x2,pair.y2,blocked);
    if(path){ path.forEach(c=>blocked.add(K(c.x,c.y))); return {num:pair.num,path,failed:false}; }
    blocked.add(K(pair.x1,pair.y1)); blocked.add(K(pair.x2,pair.y2));
    return {num:pair.num,path:null,failed:true};
  });
}

// ── Composant principal ───────────────────────────────────────────────────────
export default function CollectEmAll() {
  const [pairs,   setPairs]   = useState([]);
  const [placing, setPlacing] = useState(null);
  const [active,  setActive]  = useState(1);
  const [conns,   setConns]   = useState([]);
  const [phase,   setPhase]   = useState('place');
  const [msg,     setMsg]     = useState('Choisissez un numéro et placez deux points');

  const dotMap = useMemo(()=>{
    const m={};
    pairs.forEach(p=>{ m[K(p.x1,p.y1)]=p.num; m[K(p.x2,p.y2)]=p.num; });
    if(placing) m[K(placing.x1,placing.y1)]=placing.num;
    return m;
  },[pairs,placing]);

  const doneNums = useMemo(()=>new Set(pairs.map(p=>p.num)),[pairs]);

  const handleCell = useCallback((gx,gy)=>{
    if(phase==='result') return;
    const key=K(gx,gy);
    if(dotMap[key]!==undefined){
      if(placing&&placing.x1===gx&&placing.y1===gy){ setPlacing(null); setMsg(`Numéro ${active} annulé`); }
      return;
    }
    if(!placing){
      setPlacing({num:active,x1:gx,y1:gy});
      setMsg(`Numéro ${active} : tapez la 2ème case`);
    } else {
      if(gx===placing.x1&&gy===placing.y1) return;
      const updated=[...pairs.filter(p=>p.num!==placing.num),{num:placing.num,x1:placing.x1,y1:placing.y1,x2:gx,y2:gy}];
      setPairs(updated);
      const next=placing.num<MAX_P?placing.num+1:placing.num;
      setActive(next); setPlacing(null);
      setMsg(`Paire ${placing.num} placée ✓  —  Numéro actif : ${next}`);
    }
  },[phase,dotMap,placing,active,pairs]);

  const handleConnect = useCallback(()=>{
    if(!pairs.length){setMsg('Placez au moins une paire !');return;}
    if(placing){setMsg('Finissez de placer la paire en cours !');return;}
    const r=connectAll(pairs); setConns(r); setPhase('result');
    const f=r.filter(x=>x.failed).length;
    setMsg(f===0?'✅ Toutes les paires sont reliées !': `⚠️ ${f} paire(s) impossibles à relier`);
  },[pairs,placing]);

  const handleReset = useCallback(()=>{
    setPairs([]); setPlacing(null); setConns([]); setPhase('place'); setActive(1);
    setMsg('Choisissez un numéro et placez deux points');
  },[]);

  const handleClear = useCallback(()=>{
    setConns([]); setPhase('place'); setMsg('Points conservés — relancez la connexion');
  },[]);

  const handleDel = useCallback(num=>{
    setPairs(p=>p.filter(x=>x.num!==num));
    if(placing?.num===num) setPlacing(null);
    setConns([]); setPhase('place'); setMsg(`Paire ${num} supprimée`);
  },[placing]);

  // ── Rendu SVG ──────────────────────────────────────────────────────────────
  const grid=[];
  for(let i=0;i<=GRID;i++){
    const pos=i*CELL;
    grid.push(<Line key={`v${i}`} x1={pos} y1={0} x2={pos} y2={BPX} stroke="#ccd" strokeWidth={0.6}/>);
    grid.push(<Line key={`h${i}`} x1={0} y1={pos} x2={BPX} y2={pos} stroke="#ccd" strokeWidth={0.6}/>);
  }

  const polylines=conns.map((c,i)=>{
    if(!c.path||c.path.length<2) return null;
    const color=PAL[(c.num-1)%PAL.length];
    return <Polyline key={`c${i}`} points={c.path.map(p=>`${pcx(p.x)},${pcy(p.y)}`).join(' ')}
      stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.9}/>;
  });

  const r=CELL*0.30;
  const makeDot=(gx,gy,num,key)=>{
    const color=PAL[(num-1)%PAL.length];
    const isFirst=placing&&placing.num===num&&placing.x1===gx&&placing.y1===gy;
    return (
      <G key={key}>
        <Circle cx={pcx(gx)} cy={pcy(gy)} r={r+3} fill={color} opacity={0.18}/>
        <Circle cx={pcx(gx)} cy={pcy(gy)} r={r} fill={color} stroke="#fff" strokeWidth={isFirst?2.5:1.5}/>
        <SvgText x={pcx(gx)} y={pcy(gy)} fontSize={r*1.15} fontWeight="bold"
          textAnchor="middle" alignmentBaseline="middle" fill="#fff">{num}</SvgText>
      </G>
    );
  };
  const dots=[];
  pairs.forEach(p=>{ dots.push(makeDot(p.x1,p.y1,p.num,`d${p.num}a`)); dots.push(makeDot(p.x2,p.y2,p.num,`d${p.num}b`)); });
  if(placing) dots.push(makeDot(placing.x1,placing.y1,placing.num,'dp'));

  const cells=phase!=='result'
    ? Array.from({length:GRID},(_,gy)=>Array.from({length:GRID},(_,gx)=>(
        <TouchableOpacity key={K(gx,gy)} activeOpacity={0.5}
          onPress={()=>handleCell(gx,gy)}
          style={[st.cell,{left:gx*CELL,top:gy*CELL,width:CELL,height:CELL}]}/>
      )))
    : null;

  // ── Rendu principal ────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={st.safe}>
      <ScrollView contentContainerStyle={st.scroll}>
        <View style={st.container}>

          <Text style={st.title}>Collect Em All!</Text>

          <View style={[st.msgBox, msg.startsWith('✅')&&st.msgOk, msg.startsWith('⚠️')&&st.msgWarn]}>
            <Text style={st.msgTxt}>{msg}</Text>
          </View>

          {/* Sélecteur de numéro */}
          {phase==='place'&&(
            <View style={st.numRow}>
              <Text style={st.numLabel}>Numéro actif :</Text>
              <View style={st.numBtns}>
                {Array.from({length:MAX_P},(_,i)=>i+1).map(n=>(
                  <TouchableOpacity key={n}
                    onPress={()=>{setActive(n);setPlacing(null);}}
                    style={[st.numBtn,{backgroundColor:PAL[(n-1)%PAL.length]},active===n&&st.numBtnActive,doneNums.has(n)&&st.numBtnDone]}>
                    <Text style={st.numBtnTxt}>{n}</Text>
                    {doneNums.has(n)&&<Text style={st.numBtnCheck}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Plateau */}
          <View style={[st.boardWrap,{width:BPX,height:BPX}]}>
            <Svg width={BPX} height={BPX} style={StyleSheet.absoluteFill}>
              <Rect x={0} y={0} width={BPX} height={BPX} fill="#fff"/>
              {grid}
              {polylines}
              {dots}
            </Svg>
            {cells}
          </View>

          {/* Boutons */}
          <View style={st.btnRow}>
            <TouchableOpacity style={[st.btn,{backgroundColor:'#2ecc71'},!pairs.length&&st.btnOff]}
              onPress={handleConnect} disabled={!pairs.length}>
              <Text style={st.btnTxt}>🔗  RELIER</Text>
            </TouchableOpacity>
            {phase==='result'&&(
              <TouchableOpacity style={[st.btn,{backgroundColor:'#f39c12'}]} onPress={handleClear}>
                <Text style={st.btnTxt}>↺  Réessayer</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[st.btn,{backgroundColor:'#e74c3c'}]} onPress={handleReset}>
              <Text style={st.btnTxt}>🗑  Tout effacer</Text>
            </TouchableOpacity>
          </View>

          {/* Liste des paires */}
          {pairs.length>0&&(
            <View style={st.pairList}>
              <Text style={st.pairListTitle}>Paires placées :</Text>
              {pairs.map(p=>{
                const color=PAL[(p.num-1)%PAL.length];
                const conn=conns.find(c=>c.num===p.num);
                return (
                  <View key={p.num} style={[st.pairItem,{borderLeftColor:color}]}>
                    <View style={[st.pairDot,{backgroundColor:color}]}>
                      <Text style={st.pairDotTxt}>{p.num}</Text>
                    </View>
                    <Text style={st.pairCoord}>
                      ({p.x1},{p.y1}) → ({p.x2},{p.y2})
                      {conn&&!conn.failed?' ✅':''}{conn&&conn.failed?' ❌':''}
                    </Text>
                    {phase!=='result'&&(
                      <TouchableOpacity style={st.pairDel} onPress={()=>handleDel(p.num)}>
                        <Text style={st.pairDelTxt}>✕</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {/* Instructions */}
          <View style={st.help}>
            <Text style={st.helpTitle}>Comment jouer :</Text>
            <Text style={st.helpLine}>1. Choisissez un numéro (couleur) ci-dessus.</Text>
            <Text style={st.helpLine}>2. Tapez 2 cases pour placer la paire.</Text>
            <Text style={st.helpLine}>3. Répétez pour chaque couleur.</Text>
            <Text style={st.helpLine}>4. Appuyez sur <Text style={st.bold}>RELIER</Text> pour connecter automatiquement.</Text>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  safe:         {flex:1,backgroundColor:'#f8f9fb'},
  scroll:       {flexGrow:1},
  container:    {alignItems:'center',paddingTop:14,paddingHorizontal:12,paddingBottom:30},
  title:        {fontSize:24,fontWeight:'bold',color:'#2c3e50',letterSpacing:1,marginBottom:8},
  msgBox:       {width:'100%',backgroundColor:'#ecf0f1',borderRadius:8,paddingVertical:8,paddingHorizontal:12,marginBottom:10,alignItems:'center'},
  msgOk:        {backgroundColor:'#d5f5e3',borderColor:'#2ecc71',borderWidth:1},
  msgWarn:      {backgroundColor:'#fef9e7',borderColor:'#f39c12',borderWidth:1},
  msgTxt:       {fontSize:12,color:'#2c3e50',textAlign:'center'},
  numRow:       {width:'100%',marginBottom:10},
  numLabel:     {fontSize:12,color:'#7f8c8d',marginBottom:6},
  numBtns:      {flexDirection:'row',flexWrap:'wrap',gap:6},
  numBtn:       {width:36,height:36,borderRadius:18,justifyContent:'center',alignItems:'center',borderWidth:2,borderColor:'transparent'},
  numBtnActive: {borderColor:'#2c3e50',transform:[{scale:1.15}]},
  numBtnDone:   {opacity:0.6},
  numBtnTxt:    {color:'#fff',fontWeight:'bold',fontSize:13},
  numBtnCheck:  {position:'absolute',right:-1,top:-1,fontSize:9,color:'#2c3e50',backgroundColor:'#f8f9fb',borderRadius:5,paddingHorizontal:1},
  boardWrap:    {borderRadius:6,overflow:'hidden',elevation:3,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:3,marginBottom:12,position:'relative',borderWidth:1,borderColor:'#ccd'},
  cell:         {position:'absolute',zIndex:10},
  btnRow:       {flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'center',marginBottom:12},
  btn:          {paddingHorizontal:16,paddingVertical:10,borderRadius:9,alignItems:'center',elevation:2,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:2},
  btnOff:       {opacity:0.35},
  btnTxt:       {color:'#fff',fontWeight:'bold',fontSize:13},
  pairList:     {width:'100%',backgroundColor:'#fff',borderRadius:8,padding:10,marginBottom:12,elevation:1},
  pairListTitle:{fontSize:12,fontWeight:'bold',color:'#7f8c8d',marginBottom:5},
  pairItem:     {flexDirection:'row',alignItems:'center',paddingVertical:4,paddingHorizontal:8,backgroundColor:'#f8f9fb',borderRadius:5,borderLeftWidth:3,marginBottom:3},
  pairDot:      {width:22,height:22,borderRadius:11,justifyContent:'center',alignItems:'center',marginRight:8},
  pairDotTxt:   {color:'#fff',fontWeight:'bold',fontSize:10},
  pairCoord:    {flex:1,fontSize:11,color:'#2c3e50'},
  pairDel:      {width:22,height:22,borderRadius:11,backgroundColor:'#e74c3c',justifyContent:'center',alignItems:'center'},
  pairDelTxt:   {color:'#fff',fontWeight:'bold',fontSize:10},
  help:         {width:'100%',backgroundColor:'#fff',borderRadius:8,padding:10,elevation:1},
  helpTitle:    {fontSize:12,fontWeight:'bold',color:'#7f8c8d',marginBottom:3},
  helpLine:     {fontSize:11,color:'#95a5a6',lineHeight:18},
  bold:         {fontWeight:'bold',color:'#2c3e50'},
});