/* 即時同步：同時連兩個免費公共 MQTT 伺服器，任何一個通就能用。
   不需要登入、不需要帳號。房間名稱可用網址 ?room=xxx 另開一場。 */
const NET=(()=>{
  const P=new URLSearchParams(location.search);
  const ROOM=((P.get('room')||'main').replace(/[^\w-]/g,'').slice(0,24))||'main';
  const BASE='weilu-dazuozhan-7f3k2q/'+ROOM+'/';
  const URLS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
  const subs=[],clients=[],onConn=[];let status=()=>{};
  const match=(p,t)=>p.endsWith('/+')?(t.startsWith(p.slice(0,-1))&&!t.slice(p.length-1).includes('/')):p===t;
  const report=()=>status(clients.filter(c=>c.connected).length);
  function connect(cb){
    status=cb||status;
    if(!window.mqtt){status(-1);return}
    for(const u of URLS){
      let c;
      try{c=mqtt.connect(u,{clientId:'wl_'+Math.random().toString(16).slice(2,12),clean:true,reconnectPeriod:4000,connectTimeout:9000,keepalive:30})}catch(e){continue}
      c.on('connect',()=>{subs.forEach(([p])=>c.subscribe(BASE+p,{qos:0}));report();onConn.forEach(f=>f())});
      c.on('close',report);c.on('offline',report);c.on('error',()=>{});
      c.on('message',(topic,buf)=>{
        let d;try{d=JSON.parse(new TextDecoder().decode(buf))}catch(e){return}
        if(!d||typeof d!=='object')return;
        const t=topic.slice(BASE.length);
        subs.forEach(([p,fn])=>{if(match(p,t))fn(t,d)});
      });
      clients.push(c);
    }
  }
  const sub=(p,fn)=>{subs.push([p,fn]);clients.forEach(c=>c.connected&&c.subscribe(BASE+p,{qos:0}))};
  const pub=(t,d,retain=true)=>{const s=JSON.stringify(d);clients.forEach(c=>{if(c.connected)c.publish(BASE+t,s,{qos:0,retain})})};
  return {connect,sub,pub,onConnect:f=>onConn.push(f),ROOM};
})();
