// FANORONA-TSIVY — Jeu traditionnel malgasy (plateau 9×5)
// Capture par approche ou retrait. Capture obligatoire. Pas de rano-lava.
// IA : minimax alpha-bêta prof.4 + quiescence + boucle récursive pour les chaînes.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, StatusBar, Dimensions } from 'react-native';

// ── Constantes ────────────────────────────────────────────────────────────────
const ROWS = 5, COLS = 9, W = 'W', B = 'B';
const DIRS = [{dx:1,dy:0},{dx:-1,dy:0},{dx:0,dy:1},{dx:0,dy:-1},{dx:1,dy:1},{dx:1,dy:-1},{dx:-1,dy:1},{dx:-1,dy:-1}];
const { width: SW, height: SH } = Dimensions.get('window');
const CELL = Math.min(Math.floor((SW-24)/COLS), Math.floor((SH*0.47)/ROWS), 46);
const BW = CELL*COLS, BH = CELL*ROWS;
const K = (x,y) => `${x},${y}`;
const opp = p => p===W ? B : W;
const strong = (x,y) => (x+y)%2===0;
const inB = (x,y) => x>=0 && x<COLS && y>=0 && y<ROWS;
const legDir = (x,y,dx,dy) => (Math.abs(dx)===1&&Math.abs(dy)===1) ? strong(x,y) : true;

// ── Logique pure ──────────────────────────────────────────────────────────────
function countPieces(board) {
  let w=0, b=0;
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) { if(board[y][x]===W) w++; else if(board[y][x]===B) b++; }
  return {w,b};
}

function applyMove(board, from, to, player, caps) {
  const nb = board.map(r=>[...r]);
  nb[from.y][from.x]=null; nb[to.y][to.x]=player;
  caps.forEach(c => nb[c.y][c.x]=null);
  return nb;
}

function calcCaptures(board, from, to, player) {
  const foe=opp(player), dx=to.x-from.x, dy=to.y-from.y;
  const approach=[], withdrawal=[];
  for(let cx=to.x+dx,cy=to.y+dy; inB(cx,cy)&&board[cy][cx]===foe; cx+=dx,cy+=dy) approach.push({x:cx,y:cy});
  for(let cx=from.x-dx,cy=from.y-dy; inB(cx,cy)&&board[cy][cx]===foe; cx-=dx,cy-=dy) withdrawal.push({x:cx,y:cy});
  return {approach,withdrawal};
}

function genMoves(board, player, chain) {
  const all=[], caps=[];
  const srcs = chain ? [chain.pos] : (() => {
    const s=[]; for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) if(board[y][x]===player) s.push({x,y}); return s;
  })();
  for(const from of srcs) {
    for(const {dx,dy} of DIRS) {
      if(!legDir(from.x,from.y,dx,dy)) continue;
      const to={x:from.x+dx, y:from.y+dy};
      if(!inB(to.x,to.y)||board[to.y][to.x]!==null) continue;
      if(chain) {
        if(chain.lastDir && dx===-chain.lastDir.dx && dy===-chain.lastDir.dy) continue; // rano-lava
        if(chain.lastDir && dx===chain.lastDir.dx  && dy===chain.lastDir.dy)  continue; // même dir
        if(chain.visited.has(K(to.x,to.y))) continue;
      }
      const {approach,withdrawal}=calcCaptures(board,from,to,player);
      const mv={from,to,approach,withdrawal};
      if(approach.length||withdrawal.length) caps.push(mv);
      if(!chain) all.push(mv);
    }
  }
  if(chain) return caps;
  if(caps.length) return caps;
  return all;
}

function initBoard() {
  const b=Array(ROWS).fill(null).map(()=>Array(COLS).fill(null));
  for(let y=0;y<=1;y++) for(let x=0;x<COLS;x++) b[y][x]=B;
  for(let x=0;x<COLS;x++) {
    if(x===4) b[2][x]=null;
    else if(x===0||x===2||x===5||x===7) b[2][x]=B;
    else b[2][x]=W;
  }
  for(let y=3;y<=4;y++) for(let x=0;x<COLS;x++) b[y][x]=W;
  return b;
}

// ── IA ────────────────────────────────────────────────────────────────────────
const bestCaps = mv => {
  const {approach:a,withdrawal:w}=mv;
  if(a.length&&w.length) return a.length>=w.length?a:w;
  return a.length?a:w;
};
const capOpts = mv => {
  const {approach:a,withdrawal:w}=mv;
  if(a.length&&w.length) return [a,w];
  if(a.length) return [a];
  if(w.length) return [w];
  return [[]];
};
const mkChain = (prev,from,to) => {
  const nv=new Set(prev?.visited||[]);
  nv.add(K(from.x,from.y)); nv.add(K(to.x,to.y));
  return {pos:to, visited:nv, lastDir:{dx:to.x-from.x,dy:to.y-from.y}};
};

function evalBoard(board) {
  const {w,b:bk}=countPieces(board);
  if(w===0)  return  9000;
  if(bk===0) return -9000;
  let s=(bk-w)*120;
  const bM=genMoves(board,B,null), wM=genMoves(board,W,null);
  s+=(bM.length-wM.length)*5;
  bM.forEach(m=>{ s+=Math.max(m.approach.length,m.withdrawal.length)*30; });
  wM.forEach(m=>{ s-=Math.max(m.approach.length,m.withdrawal.length)*30; });
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) {
    const c=board[y][x]; if(!c) continue;
    const cent=(1-Math.abs(x-4)/4)+(1-Math.abs(y-2)/2);
    s+=c===B?cent*0.6:-cent*0.6;
    for(const {dx,dy} of DIRS) {
      const nx=x+dx,ny=y+dy; if(!inB(nx,ny)) continue;
      if(board[ny][nx]===c) s+=c===B?1.5:-1.5;
    }
  }
  return s;
}

function quiescence(board,alpha,beta,maxP,player,qdepth) {
  const stand=evalBoard(board);
  if(qdepth<=0) return stand;
  if(maxP){if(stand>=beta)return beta; alpha=Math.max(alpha,stand);}
  else    {if(stand<=alpha)return alpha; beta=Math.min(beta,stand);}
  const mvs=genMoves(board,player,null).filter(m=>m.approach.length||m.withdrawal.length);
  if(!mvs.length) return stand;
  let best=stand;
  for(const m of mvs) {
    const sc=quiescence(applyMove(board,m.from,m.to,player,bestCaps(m)),alpha,beta,!maxP,opp(player),qdepth-1);
    if(maxP){if(sc>best)best=sc; alpha=Math.max(alpha,best); if(beta<=alpha)break;}
    else    {if(sc<best)best=sc; beta=Math.min(beta,best);   if(beta<=alpha)break;}
  }
  return best;
}

function minimax(board,depth,alpha,beta,maxP,player,chain) {
  const {w,b:bk}=countPieces(board);
  if(w===0)  return  9000+depth*10;
  if(bk===0) return -9000-depth*10;
  if(depth===0) return quiescence(board,alpha,beta,maxP,player,2);
  const mvs=genMoves(board,player,chain);
  if(!mvs.length) {
    if(chain) return minimax(board,depth-1,alpha,beta,!maxP,opp(player),null);
    return maxP?-8500:8500;
  }
  const ordered=mvs.map(m=>{
    const cs=Math.max(m.approach.length,m.withdrawal.length)*50;
    const cx=(4-Math.abs(m.to.x-4))+(2-Math.abs(m.to.y-2));
    return {m,sort:cs+cx};
  }).sort((a,b2)=>b2.sort-a.sort).slice(0,10).map(x=>x.m);

  let best=maxP?-Infinity:Infinity;
  for(const m of ordered) {
    for(const caps of capOpts(m)) {
      const nb=applyMove(board,m.from,m.to,player,caps);
      let sc;
      if(caps.length) {
        const nc=mkChain(chain,m.from,m.to);
        sc=genMoves(nb,player,nc).length&&depth>1
          ? minimax(nb,depth-1,alpha,beta,maxP, player,      nc)
          : minimax(nb,depth-1,alpha,beta,!maxP,opp(player), null);
      } else {
        sc=minimax(nb,depth-1,alpha,beta,!maxP,opp(player),null);
      }
      if(maxP&&sc>best){best=sc; alpha=Math.max(alpha,best); if(beta<=alpha) break;}
      if(!maxP&&sc<best){best=sc; beta=Math.min(beta,best);  if(beta<=alpha) break;}
    }
  }
  return best;
}

function aiChooseMove(board,chain) {
  const mvs=genMoves(board,B,chain||null);
  if(!mvs.length) return null;
  let bestResult=null, bestScore=-Infinity;
  for(const m of mvs) {
    for(const caps of capOpts(m)) {
      const nb=applyMove(board,m.from,m.to,B,caps);
      let sc;
      if(caps.length) {
        const nc=mkChain(chain,m.from,m.to);
        sc=genMoves(nb,B,nc).length
          ? minimax(nb,4,-Infinity,Infinity,true,B,nc)
          : minimax(nb,4,-Infinity,Infinity,false,W,null);
        sc+=caps.length*400;
      } else {
        sc=minimax(nb,4,-Infinity,Infinity,false,W,null);
      }
      if(sc>bestScore){bestScore=sc; bestResult={mv:m,caps};}
    }
  }
  return bestResult||{mv:mvs[0],caps:bestCaps(mvs[0])};
}

// ── Composant principal ───────────────────────────────────────────────────────
export default function FanoronaGame() {
  const [board,  setBoard]  = useState(()=>initBoard());
  const [mode,   setMode]   = useState(null);
  const [curP,   setCurP]   = useState(W);
  const [sel,    setSel]    = useState(null);
  const [dests,  setDests]  = useState([]);
  const [chain,  setChain]  = useState(null);
  const [winner, setWinner] = useState(null);
  const [think,  setThink]  = useState(false);
  const [choice, setChoice] = useState(null); // mode choix visuel approche/retrait

  const boardRef  = useRef(board);
  const winRef    = useRef(winner);
  const aiTimer   = useRef(null);
  const aiRunning = useRef(false);

  useEffect(()=>{ boardRef.current=board; });
  useEffect(()=>{ winRef.current=winner; });
  useEffect(()=>()=>{ clearTimeout(aiTimer.current); aiRunning.current=false; },[]);

  const {w:wC,b:bC}=countPieces(board);

  const dedup = pts => { const s=new Set(); return pts.filter(p=>{const k=K(p.x,p.y);if(s.has(k))return false;s.add(k);return true;}); };

  const startGame = useCallback(m=>{
    clearTimeout(aiTimer.current); aiRunning.current=false;
    setBoard(initBoard()); setMode(m); setCurP(W);
    setSel(null); setDests([]); setChain(null);
    setWinner(null); setThink(false); setChoice(null);
  },[]);

  useEffect(()=>{
    if(!mode||winner) return;
    if(wC===0) setWinner('NOIR');
    else if(bC===0) setWinner('BLANC');
  },[board,mode]);

  const endTurn = useCallback((b,fromP)=>{
    const next=opp(fromP);
    if(!genMoves(b,next,null).length){ setWinner(fromP===W?'BLANC':'NOIR'); return; }
    setCurP(next); setSel(null); setDests([]); setChain(null); setChoice(null);
  },[]);

  const commitMove = useCallback((from,to,caps,prevChain,player)=>{
    setChoice(null);
    const nb=applyMove(boardRef.current,from,to,player,caps);
    setBoard(nb); boardRef.current=nb;
    if(caps.length) {
      const nc=mkChain(prevChain,from,to);
      const cont=genMoves(nb,player,nc);
      if(cont.length){ setChain(nc); setSel(to); setDests(dedup(cont.map(m=>m.to))); }
      else { setChain(null); setSel(null); setDests([]); endTurn(nb,player); }
    } else { endTurn(nb,player); }
  },[endTurn]);

  const resolveCapture = useCallback((from,to,mv,ch,player,isAI)=>{
    const {approach:a,withdrawal:w2}=mv;
    const hasA=a.length>0, hasW=w2.length>0;
    if(isAI) { commitMove(from,to,hasA&&hasW?(a.length>=w2.length?a:w2):hasA?a:hasW?w2:[],ch,player); return; }
    if(hasA&&hasW) { setChoice({from,to,approach:a,withdrawal:w2,chain:ch}); }
    else { commitMove(from,to,hasA?a:hasW?w2:[],ch,player); }
  },[commitMove]);

  const confirmChoice = useCallback(type=>{
    if(!choice) return;
    const {from,to,approach,withdrawal,chain:ch}=choice;
    commitMove(from,to,type==='approach'?approach:withdrawal,ch,curP);
  },[choice,commitMove,curP]);

  const handlePress = useCallback((x,y)=>{
    if(winner||(mode==='AI'&&curP===B)) return;
    if(choice){
      if(choice.approach.some(p=>p.x===x&&p.y===y)){confirmChoice('approach');return;}
      if(choice.withdrawal.some(p=>p.x===x&&p.y===y)){confirmChoice('withdrawal');return;}
      return;
    }
    const cell=board[y][x];
    if(chain){
      if(!dests.some(d=>d.x===x&&d.y===y)) return;
      const mv=genMoves(board,curP,chain).find(m=>m.from.x===chain.pos.x&&m.from.y===chain.pos.y&&m.to.x===x&&m.to.y===y);
      if(mv) resolveCapture(chain.pos,{x,y},mv,chain,curP,false);
      return;
    }
    if(cell===curP){
      const ds=dedup(genMoves(board,curP,null).filter(m=>m.from.x===x&&m.from.y===y).map(m=>m.to));
      setSel({x,y}); setDests(ds); return;
    }
    if(sel&&cell===null){
      if(!dests.some(d=>d.x===x&&d.y===y)){setSel(null);setDests([]);return;}
      const mv=genMoves(board,curP,null).find(m=>m.from.x===sel.x&&m.from.y===sel.y&&m.to.x===x&&m.to.y===y);
      if(mv) resolveCapture(sel,{x,y},mv,null,curP,false);
    } else { setSel(null); setDests([]); }
  },[winner,mode,curP,board,chain,dests,sel,choice,resolveCapture,confirmChoice]);

  // Boucle IA récursive via setTimeout imbriqués
  const runAIStep = useCallback((b,ch)=>{
    if(winRef.current){aiRunning.current=false;setThink(false);return;}
    const res=aiChooseMove(b,ch);
    if(!res){aiRunning.current=false;setThink(false);endTurn(b,B);return;}
    const {mv:m,caps}=res;
    const nb=applyMove(b,m.from,m.to,B,caps);
    setBoard(nb); boardRef.current=nb;
    if(caps.length){
      const nc=mkChain(ch,m.from,m.to);
      if(genMoves(nb,B,nc).length){ setChain(nc); setSel(m.to); aiTimer.current=setTimeout(()=>runAIStep(nb,nc),500); }
      else { setChain(null);setSel(null);setDests([]); aiRunning.current=false;setThink(false); endTurn(nb,B); }
    } else { aiRunning.current=false;setThink(false); endTurn(nb,B); }
  },[endTurn]);

  useEffect(()=>{
    if(mode!=='AI'||curP!==B||winner||aiRunning.current) return;
    aiRunning.current=true; setThink(true);
    aiTimer.current=setTimeout(()=>runAIStep(boardRef.current,null),600);
    return ()=>clearTimeout(aiTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[curP,mode,winner]);

  const handleStop = useCallback(()=>{ if(chain) endTurn(board,curP); },[chain,board,curP,endTurn]);

  // Marqueurs visuels pour le choix approche/retrait
  const appSet  = new Set(choice?.approach.map(p=>K(p.x,p.y))||[]);
  const witSet  = new Set(choice?.withdrawal.map(p=>K(p.x,p.y))||[]);
  const pending = choice ? K(choice.to.x,choice.to.y) : null;
  const showStop= !!chain&&!choice&&!(mode==='AI'&&curP===B);
  const isW=curP===W;

  // ── Menu ──────────────────────────────────────────────────────────────────
  if(!mode) return (
    <View style={s.menu}>
      <Text style={s.mT}>FANORONA</Text>
      <Text style={s.mS}>Fanorona-Tsivy  —  Plateau 9×5</Text>
      <Text style={s.mD}>Capturez toutes les pièces adverses{'\n'}par approche ou par retrait.{'\n'}La capture est obligatoire.</Text>
      <TouchableOpacity style={[s.mBtn,{backgroundColor:'#e67e22'}]} onPress={()=>startGame('LOCAL')}><Text style={s.mBtnT}>DEUX JOUEURS</Text></TouchableOpacity>
      <TouchableOpacity style={[s.mBtn,{backgroundColor:'#27ae60'}]} onPress={()=>startGame('AI')}><Text style={s.mBtnT}>CONTRE L'IA</Text></TouchableOpacity>
    </View>
  );

  // ── Jeu ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" />

      {/* En-tête */}
      <View style={s.hdr}>
        {winner ? (
          <View style={s.row}>
            <Text style={s.winT}>🏆 {winner} GAGNE !</Text>
            <TouchableOpacity style={s.bGreen} onPress={()=>startGame(mode)}><Text style={s.bT}>REJOUER</Text></TouchableOpacity>
          </View>
        ) : (
          <View style={s.row}>
            <View>
              <Text style={[s.player,{color:isW?'#c0392b':'#2c3e50'}]}>{isW?'⬜ BLANCS':'⬛ NOIRS'}{think?'  ···':''}</Text>
              <Text style={s.score}>⬜ {wC}  vs  ⬛ {bC}{chain?'   🔗 Chaîne':''}</Text>
            </View>
            <View style={s.btns}>
              {showStop && <TouchableOpacity style={s.bRed} onPress={handleStop}><Text style={s.bT}>STOP</Text></TouchableOpacity>}
              <TouchableOpacity style={s.bGray} onPress={()=>{clearTimeout(aiTimer.current);aiRunning.current=false;setMode(null);}}>
                <Text style={[s.bT,{color:'#7f8c8d'}]}>QUITTER</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Plateau */}
      <View style={s.bWrap}>
        <View style={[s.board,{width:BW,height:BH}]}>
          {/* Grille */}
          {Array.from({length:ROWS},(_,y)=>Array.from({length:COLS},(_,x)=>(
            <View key={`g${x}${y}`} pointerEvents="none"
              style={[s.gcell,{width:CELL,height:CELL,left:x*CELL,top:y*CELL}]}>
              <View style={s.lH}/><View style={s.lV}/>
              {strong(x,y)&&<><View style={[s.diag,{transform:[{rotate:'45deg'}]}]}/><View style={[s.diag,{transform:[{rotate:'-45deg'}]}]}/></>}
            </View>
          )))}
          {/* Pièces */}
          {board.map((row,y)=>row.map((cell,x)=>{
            const k=K(x,y);
            const isSel=sel?.x===x&&sel?.y===y;
            const isDest=!choice&&dests.some(d=>d.x===x&&d.y===y);
            const isActive=chain?.pos.x===x&&chain?.pos.y===y;
            const visited=chain?.visited.has(k)&&!isActive;
            const isApp=appSet.has(k), isWit=witSet.has(k), isPend=pending===k;
            let bg=null;
            if(isSel) bg=s.cSel;
            else if(isActive&&!isSel) bg=s.cChain;
            else if(isDest&&!cell)    bg=s.cDest;
            else if(isPend)           bg=s.cPend;
            else if(isApp)            bg=s.cApp;
            else if(isWit)            bg=s.cWit;
            return (
              <TouchableOpacity key={`c${x}${y}`} activeOpacity={0.75}
                disabled={!!winner||(mode==='AI'&&curP===B)}
                onPress={()=>handlePress(x,y)}
                style={[s.cell,{width:CELL,height:CELL,left:x*CELL,top:y*CELL},bg]}>
                {cell&&<View style={[s.piece,{
                  width:CELL*0.66,height:CELL*0.66,
                  backgroundColor:cell===W?'#f2ece0':'#1a1a2a',
                  borderColor:(isApp?'#f39c12':isWit?'#9b59b6':cell===W?'#9a6e0a':'#44455a'),
                  borderWidth:(isApp||isWit)?3:2, opacity:visited?0.38:1,
                }]}/>}
                {isDest&&!cell&&<View style={[s.dot,{width:CELL*0.28,height:CELL*0.28}]}/>}
                {isPend&&!cell&&<View style={[s.dotP,{width:CELL*0.28,height:CELL*0.28}]}/>}
              </TouchableOpacity>
            );
          }))}
        </View>
      </View>

      {/* Choix visuel approche/retrait */}
      {choice&&(
        <View style={s.choiceBar}>
          <Text style={s.choiceTitle}>Quelle capture ?</Text>
          <View style={s.choiceBtns}>
            <TouchableOpacity style={[s.choiceBtn,{backgroundColor:'#e67e22'}]} onPress={()=>confirmChoice('approach')}>
              <Text style={s.choiceBtnT}>▶ Approche{'\n'}{choice.approach.length} pièce{choice.approach.length>1?'s':''}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.choiceBtn,{backgroundColor:'#8e44ad'}]} onPress={()=>confirmChoice('withdrawal')}>
              <Text style={s.choiceBtnT}>◀ Retrait{'\n'}{choice.withdrawal.length} pièce{choice.withdrawal.length>1?'s':''}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Aide */}
      {!choice&&<Text style={s.hint} numberOfLines={1}>
        {winner?'':chain?'Capturez encore ou appuyez STOP pour terminer':sel?'Touchez une case verte pour vous déplacer':`Sélectionnez une pièce ${isW?'blanche':'noire'}`}
      </Text>}
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  menu:  {flex:1,backgroundColor:'#2c3e50',justifyContent:'center',alignItems:'center',padding:24},
  mT:    {color:'#f1c40f',fontWeight:'bold',fontSize:42,letterSpacing:4,marginBottom:4},
  mS:    {color:'#bdc3c7',fontSize:13,marginBottom:10},
  mD:    {color:'#95a5a6',fontSize:13,textAlign:'center',lineHeight:21,maxWidth:280,marginBottom:40},
  mBtn:  {width:'82%',paddingVertical:16,borderRadius:10,alignItems:'center',marginBottom:12},
  mBtnT: {color:'#fff',fontWeight:'bold',fontSize:17,letterSpacing:1},
  root:  {flex:1,backgroundColor:'#fdfcf0',alignItems:'center'},
  hdr:   {width:'97%',marginTop:8,marginBottom:6,backgroundColor:'#fff',borderRadius:10,paddingHorizontal:14,paddingVertical:9,elevation:3,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.1,shadowRadius:3},
  row:   {flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  winT:  {fontSize:16,fontWeight:'bold',color:'#27ae60'},
  player:{fontSize:16,fontWeight:'900'},
  score: {fontSize:12,color:'#7f8c8d',marginTop:1},
  btns:  {flexDirection:'row',alignItems:'center',gap:8},
  bGreen:{backgroundColor:'#27ae60',paddingHorizontal:14,paddingVertical:7,borderRadius:7},
  bRed:  {backgroundColor:'#e74c3c',paddingHorizontal:14,paddingVertical:7,borderRadius:7},
  bGray: {paddingHorizontal:12,paddingVertical:7,borderRadius:7,borderWidth:1,borderColor:'#ddd'},
  bT:    {color:'#fff',fontWeight:'bold',fontSize:12},
  bWrap: {flex:1,justifyContent:'center',alignItems:'center'},
  board: {backgroundColor:'#DEB887',borderRadius:3,borderWidth:2,borderColor:'#8B6914',position:'relative',overflow:'hidden',elevation:5,shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.2,shadowRadius:4},
  gcell: {position:'absolute',justifyContent:'center',alignItems:'center'},
  cell:  {position:'absolute',zIndex:10,justifyContent:'center',alignItems:'center'},
  cSel:  {backgroundColor:'rgba(192,57,43,0.35)',borderRadius:3},
  cChain:{backgroundColor:'rgba(192,57,43,0.18)',borderRadius:3},
  cDest: {backgroundColor:'rgba(39,174,96,0.28)',borderRadius:3},
  cPend: {backgroundColor:'rgba(39,174,96,0.15)',borderRadius:3},
  cApp:  {backgroundColor:'rgba(243,156,18,0.38)',borderRadius:3},
  cWit:  {backgroundColor:'rgba(155,89,182,0.38)',borderRadius:3},
  piece: {borderRadius:100,borderWidth:2,elevation:3,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.3,shadowRadius:2},
  dot:   {borderRadius:100,backgroundColor:'rgba(39,174,96,0.72)'},
  dotP:  {borderRadius:100,backgroundColor:'rgba(39,174,96,0.40)'},
  lH:    {position:'absolute',width:'100%',height:1.5,backgroundColor:'#8B6914'},
  lV:    {position:'absolute',width:1.5,height:'100%',backgroundColor:'#8B6914'},
  diag:  {position:'absolute',width:'143%',height:1.5,backgroundColor:'#8B6914'},
  choiceBar:  {width:'97%',backgroundColor:'#fff',borderRadius:10,paddingHorizontal:14,paddingVertical:10,marginBottom:4,elevation:4,shadowColor:'#000',shadowOffset:{width:0,height:1},shadowOpacity:0.12,shadowRadius:3},
  choiceTitle:{fontSize:13,fontWeight:'700',color:'#2c3e50',textAlign:'center',marginBottom:8},
  choiceBtns: {flexDirection:'row',gap:10,justifyContent:'center'},
  choiceBtn:  {flex:1,paddingVertical:10,borderRadius:8,alignItems:'center'},
  choiceBtnT: {color:'#fff',fontWeight:'bold',fontSize:13,textAlign:'center',lineHeight:18},
  hint:  {fontSize:11,color:'#95a5a6',textAlign:'center',paddingVertical:8,paddingHorizontal:10},
});