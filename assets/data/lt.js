/* assets/data/lt.js - dibuat otomatis oleh emit_site.py, jangan diedit manual. */
window.MMJ_DATA = window.MMJ_DATA || {};
(function(){
  if (window.MMJ_INFLATE) return;
  var MISS = "\u0000MISSING\u0000";
  var AL = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/";
  function inf(n){
    if (n === null || typeof n !== "object") return n;
    if (Array.isArray(n)){ var a=[],i; for(i=0;i<n.length;i++) a.push(inf(n[i])); return a; }
    if (n.$O){ var o={},k; for(k in n.$O) o[k]=inf(n.$O[k]); return o; }
    if (n.$A){ var b=[],j; for(j=0;j<n.$A.length;j++) b.push(inf(n.$A[j])); return b; }
    if (n.$T){
      /* tabel: list of arrays -> kolom-kolom (RLE / packed sesuai mode) */
      var t=n.$T, tcols=t.c, tdicts=t.d||[], tmodes=t.m||[], out=[], i3, j3, k3, tcol, tdv, tmode;
      for (i3=0;i3<tcols.length;i3++){
        tcol=tcols[i3]; tdv=tdicts[i3]; tmode=tmodes[i3]||0;
        if (tmode===1){
          var pos3=0;
          for (j3=0;j3<tcol.length;j3++){
            var run=tcol[j3], val=run[0], cnt=run[1];
            val = tdv ? tdv[val] : val;
            val = inf(val);
            for (k3=0;k3<cnt;k3++){
              if (!out[pos3]) out[pos3]=[];
              out[pos3].push(val);
              pos3++;
            }
          }
        } else if (tmode===2){
          /* indeks disimpan sebagai string 1-2 byte per nilai */
          var s2=tcol, w2=(tdv && tdv.length<=64)?1:2, n2=Math.floor(s2.length/w2);
          for (j3=0;j3<n2;j3++){
            var ix=0;
            for (k3=0;k3<w2;k3++) ix = ix*64 + AL.indexOf(s2.charAt(j3*w2+k3));
            if (!out[j3]) out[j3]=[];
            out[j3].push(inf(tdv[ix]));
          }
        } else {
          for (j3=0;j3<tcol.length;j3++){
            if (!out[j3]) out[j3]=[];
            out[j3].push(tdv ? inf(tdv[tcol[j3]]) : inf(tcol[j3]));
          }
        }
      }
      return out;
    }
    if (n.$D){
      var keys=n.$D, cols=n.$R, dict=n.$S||{}, modes=n.$M||[], rows=[], i2, j2, k2, col, d, v, dv;
      for (i2=0;i2<cols.length;i2++){
        col=cols[i2]; d=dict[i2];
        var md = modes[i2]||0;
        if (md===1){
          var pos2=0;
          for (j2=0;j2<col.length;j2++){
            v=col[j2][0]; dv = (d !== undefined) ? d[v] : v;
            if (dv === MISS){ pos2 += col[j2][1]; continue; }
            dv = inf(dv);
            for (k2=0;k2<col[j2][1];k2++){
              while (rows.length <= pos2+k2) rows.push({});
              rows[pos2+k2][keys[i2]] = dv;
            }
            pos2 += col[j2][1];
          }
        } else if (md===2){
          var s3=col, w3=(d && d.length<=64)?1:2, n3=Math.floor(s3.length/w3);
          for (j2=0;j2<n3;j2++){
            var ix2=0;
            for (k2=0;k2<w3;k2++) ix2 = ix2*64 + AL.indexOf(s3.charAt(j2*w3+k2));
            dv = d[ix2];
            while (rows.length <= j2) rows.push({});
            if (dv !== MISS) rows[j2][keys[i2]] = inf(dv);
          }
        } else {
          for (j2=0;j2<col.length;j2++){
            while (rows.length <= j2) rows.push({});
            if (d !== undefined){
              dv = d[col[j2]];
              if (dv !== MISS) rows[j2][keys[i2]] = inf(dv);
            }
            else {
              v = col[j2];
              if (v !== MISS && v !== undefined) rows[j2][keys[i2]] = inf(v);
            }
          }
        }
      }
      return rows;
    }
    return n;
  }
  window.MMJ_INFLATE = inf;
})();
window.MMJ_DATA["lt"] = window.MMJ_INFLATE({"$O":{"types":{"$D":["c","n"],"$R":[["R","S","A","E","M","T","NH","CP","D","SI","WB","FM","MC","RG"],["Rain","Slippery","Accident","Evacuation","Mobilisation","Technical","National Holiday","Community Party","Dust","Social Issue","Weigh Bridge Operational","Force Majeure","Mitra Company","Regulation"]]},"routes":{"$A":["H1","ISP","H2"]},"pos":{"$D":["n","r"],"$R":[["MMJ KM 124","MMJ KM 118","SBL Port"],["H1","H1","H2"]]},"areas":{"$O":{"H1":{"$A":["Area Mekar Sari","Area Ketapat","Area Bintialo","Area Dayung"]},"ISP":{"$A":["Area ISP"]},"H2":{"$A":["Area Selaro","Area Pakerin","Area B 80","Area Mendis"]}}},"stop":{"$D":["d","r","c","t2","h","km","area","blok","desc","f","t","no"],"$R":[[["2027-01-01",7]],["ISP","H1","ISP","H2","ISP","H2","ISP"],["MC","T","MC","MC","MC","M","MC"],["Changed Shift","Technical","Meals and rest","Friday prayers","Changed Shift","Mobilisation","Meals and rest"],[0.333333,2.0,0.333333,1.033333,0.333333,0.45,0.333333],[68.0,118.0,68.0,0.4,68.0,32.0,68.0],["Area ISP","Area Ketapat","Area ISP","Area Mendis","Area ISP","Area Pakerin","Area ISP"],["ISP RMC H1","Ketapat Blok 2","ISP RMC H1","Mendis Blok 1","ISP RMC H1","Pakerin Blok 1","ISP RMC H1"],["Mitra Company, Tutup Portal, DT Muatan & Kosongan Mitra BSL & TRA, ISP IN & ISP OUT, OP A2B Mitra Tambang Over Shift di KM 68,00 (06:00-07:00)","Technical, Kondisi Jalan Belum Layak untuk Dilalui di KM 118,00 (06:00-08:00)","Mitra Company, Tutup Portal, DT Muatan & Kosongan Mitra BSL & TRA, ISP IN & ISP OUT, OP A2B Mitra Tambang Istirahat di KM 68,00 (12:00-13:00)","Mitra Company, Tutup Portal Team Timbangan SBL Sholat Jum'at di KM 0,40 (12:00-13:02)","Mitra Company, Tutup Portal, DT Muatan & Kosongan Mitra BSL & TRA, ISP IN & ISP OUT, OP A2B Mitra Tambang Over Shift di KM 68,00 (18:00-19:00)","Mobilisation, Penyetopan Sementara, Mobilisasi HD KPP Mitra TRA di KM 32,00 (22:36-23:03)","Mitra Company, Tutup Portal, DT Muatan & Kosongan Mitra BSL & TRA, ISP IN & ISP OUT, OP A2B Mitra Tambang Istirahat di KM 68,00 (00:00-01:00)"],["06:00","06:00","12:00","12:00","18:00","22:36","00:00"],["07:00","08:00","13:00","13:02","19:00","23:03","01:00"],[1,2,3,4,5,6,7]],"$M":[1,0,0,0,0,0,0,0,0,0,0,0]},"rain":{"$D":["d","p","mm","h","f","t","no"],"$R":["00",["MMJ KM 124","MMJ KM 118"],[4.0,0.5],[0.366667,0.266667],["15:58","14:34"],["16:20","14:50"],[1,2]],"$S":{"0":["2027-01-01"]},"$M":[2,0,0,0,0,0,0]},"cek":{"$A":[]},"meta":{"$O":{"source":"2027.01. Info stop Hauling R_00.xlsx","files":{"$D":["file","ym","stop","rain","h","sbl"],"$R":[["2027.01. Info stop Hauling R_00.xlsx"],["2027-01"],[7],[2],[4.8166666666666655],[0]]},"first":"2027-01-01","last":"2027-01-01","generated":"02-01-2027 15:45"}}}});
