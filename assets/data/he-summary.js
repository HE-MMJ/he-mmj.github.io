/* assets/data/he-summary.js - dibuat otomatis oleh emit_site.py, jangan diedit manual. */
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
window.MMJ_DATA["he"] = window.MMJ_INFLATE({"$O":{"meta":{"$O":{"generated":"04-12-2026 11:49","periode":"November 2026","lastDate":"2026-11-30"}},"unit":69,"wtUnit":31,"totalUnit":100,"hm":15322.5,"ma":91.0,"pa":92.7,"fuel":209956.0,"ratio":13.57,"penyiraman":2367,"belumUnit":31,"vendor":{"$D":["v","unit","hm","ma","fuel"],"$R":[["BDK","GIP H1","GIP H2","JTU","SKN"],[6,31,16,11,5],[1439.8,7127.6,3275.7,2430.7,1048.7],[94.1,93.5,91.7,85.5,81.2],[13973.4,96715.8,45470.1,35414.1,18382.6]]},"rows":{"$D":["u","v","a","j","ma","hm","pa","fuel","ratio","cap","belum"],"$R":[["MG-01 GIP H2","MG-03 GIP H2","MG-04 GIP H2","VC-01 GIP H2","VC-02 GIP H2","VC-03 GIP H2","VC-04 GIP H2","VC-06 GIP H2","EX-01 GIP H2","EX-02 GIP H2","EX-03 GIP H2","DT-02 GIP H2","DT-03 GIP H2","DT-04 GIP H2","TRADO-02 GIP H2","FT-03 GIP H2","MG-01 GIP","MG-02 GIP","MG-07 GIP","MG-08 GIP","MG-09 GIP","MG-10 GIP","VC-01 GIP","VC-02 GIP","VC-03 GIP","VC-04 GIP","VC-07 GIP","VC-08 GIP","VC-10 GIP","VC-11 GIP","VC-12 GIP","VC-13 GIP","VC-14 GIP","EX-01 GIP","EX-02 GIP","EX-03 GIP","EX-04 GIP","EX-05 GIP","DT 11 GIP","DT 12 GIP","DT 13 GIP","DT 14 GIP","DT 15 GIP","DT 16 GIP","TRADO 01 GIP","FT- 01 GIP","FT- 02 GIP","MG-01 JTU","VC-01 JTU","MG-02 JTU","VC-02 JTU","MG-03 JTU","VC-03 JTU","VC-07 JTU","VC-08 JTU","EX-02 JTU","EX-04 JTU","EX-05 JTU","DT 08 BDK","DT 10 BDK","DT 11 BDK","DT 14 BDK","DT 15 BDK","DT 20 BDK","MG-01 SKN","MG-02 SKN","VC-01 SKN","VC-02 SKN","EX-01 SKN"],[["GIP H2",16],["GIP H1",31],["JTU",11],["BDK",6],["SKN",5]],"001001110010110022345522353455426465324552232526677888767888767678786","000111112223334500000011111111111222223333336550101011122233333300112",[97.17,91.17,97.53,98.77,95.33,99.33,83.33,96.67,96.17,98.07,96.33,95.0,93.83,92.17,36.0,100.0,83.08,98.47,96.48,96.67,94.17,93.87,99.17,97.63,100.0,96.2,100.0,86.67,99.33,88.33,99.33,100.0,85.7,98.15,91.41,94.25,97.42,95.43,90.2,94.01,72.21,95.2,89.37,90.27,76.63,100.0,100.0,99.1,100.0,50.13,75.0,85.57,92.2,49.07,95.27,98.7,95.93,100.0,93.3,88.67,91.0,97.7,93.67,100.0,89.3,98.63,95.7,23.53,98.67],[230.8,215.3,239.4,236.4,218.4,238.6,205.7,222.3,180.5,231.1,241.3,213.3,188.8,215.9,46.9,151.0,209.8,240.0,240.0,239.0,240.0,240.0,238.0,240.0,240.0,238.8,240.0,208.0,240.0,219.5,234.5,240.0,218.8,240.0,239.1,230.9,240.0,240.0,238.0,239.0,190.0,236.6,239.2,234.0,114.4,240.0,240.0,250.0,255.4,139.9,217.8,211.5,218.5,133.4,250.2,255.9,233.1,265.0,248.8,228.0,239.0,242.0,243.0,239.0,231.0,248.9,254.0,66.8,248.0],[97.0,95.0,98.0,99.0,97.0,99.0,85.0,97.0,96.0,98.0,97.0,96.0,96.0,94.0,41.0,100.0,85.0,98.0,97.0,97.0,94.0,95.0,99.0,98.0,100.0,96.0,100.0,97.0,99.0,90.0,100.0,100.0,88.0,98.0,91.0,98.0,97.0,95.0,92.0,94.0,82.0,96.0,90.0,92.0,79.0,100.0,100.0,98.0,100.0,84.0,80.0,86.0,99.0,57.0,100.0,100.0,99.0,100.0,93.0,89.0,91.0,98.0,94.0,100.0,89.0,99.0,97.0,25.0,99.0],[4262.0,4222.0,4742.0,2890.0,2682.4,3742.5,2515.4,2710.8,3430.0,3912.8,4074.8,1840.0,1576.0,1792.0,564.4,513.0,3398.2,3716.5,4882.0,4734.0,4765.9,4558.6,2849.6,2641.0,2994.0,2793.0,2541.0,2186.0,3542.9,2622.2,2902.0,2880.4,2646.6,4183.8,5523.0,3977.7,4677.3,4384.9,2419.0,2442.0,1973.0,2330.0,2406.0,2373.0,1452.2,960.0,960.0,4064.6,3110.8,1946.0,2173.8,3325.1,2377.0,1490.1,2783.2,5504.7,4117.7,4521.1,2683.0,2212.2,2321.9,2251.9,2328.3,2176.1,4468.7,4424.8,3427.4,923.6,5138.1],[18.47,19.61,19.81,12.23,12.28,15.69,12.23,12.19,19.0,16.93,16.89,8.63,8.35,8.3,12.03,3.4,16.2,15.49,20.34,19.81,19.86,18.99,11.97,11.0,12.48,11.7,10.59,10.51,14.76,11.95,12.38,12.0,12.1,17.43,23.1,17.23,19.49,18.27,10.16,10.22,10.38,9.85,10.06,10.14,12.69,4.0,4.0,16.26,12.18,13.91,9.98,15.72,10.88,11.17,11.12,21.51,17.67,17.06,10.78,9.7,9.72,9.31,9.58,9.1,19.35,17.78,13.49,13.83,20.72],"000112113334445607000011111121111333334444445667171711133344444400113",[[0,16],[1,31],[0,22]]],"$S":{"2":["Area Mendis","Area B 80","Area Bintialo","Area Dayung","Area Mekarsari","Area Ketapat","Area ISP","Area Selaro","Area Pakerin"],"3":["Motor Grader","Compactor","Excavator","Dump Truck","","Fuel Truck","Trado"],"9":["14 FT","10 Ton","20 Ton","PC 200","30 Ton","-","5 KL","12 FT"]},"$M":[0,1,2,2,0,0,0,0,0,2,1]},"wt":{"$D":["u","v","p","hm","ma","pa"],"$R":[["WT SKN-01","WT SKN-02","WT SKN-03","WT SKN-04","WT ASA-01","WT FBS-02","WT FBS-03","WT FBS-04","WT FBS-05","WT PBT-01","WT 01 TJP","WT 02 TJP","WT 03 TJP","WT 04 TJP","WT 05 TJP","WT 06 TJP","WT 09 TJP","WT 10 TJP","WT 11 TJP","WT 12 TJP","WT 13 TJP","WT-18 TJP","WT-19 TJP","WT-22 TJP","WT-23 TJP","WT-24 TJP","WT-25 TJP","WT TLK-01","WT TSA-01","WT TSA-02","WT TSA-03"],[["SKN",4],["WT ASA",1],["WT FBS",4],["WT PBT",1],["WT TJP",17],["WT TLK",1],["WT TSA",3]],[66.0,132.0,47.0,31.0,68.0,101.0,35.0,27.0,94.0,81.0,59.0,95.0,84.0,77.0,62.0,84.0,78.0,85.0,83.0,90.0,55.0,96.0,76.0,94.0,67.0,65.0,105.0,0.0,85.0,124.0,121.0],[97.5,148.5,59.3,47.1,0.0,207.0,84.0,72.0,193.5,205.0,118.2,167.8,149.8,159.0,119.8,158.6,159.5,176.1,159.0,184.3,111.6,170.7,137.6,168.2,113.5,114.0,155.0,0.0,156.0,166.0,262.0],[72.89,79.53,31.5,51.11,40.33,94.17,100.0,97.5,89.08,97.64,81.57,100.0,93.87,65.42,75.53,98.06,85.14,94.72,92.78,92.99,78.07,91.72,90.92,87.03,80.29,70.08,95.42,0.0,100.0,93.67,95.56],[96.0,85.0,45.0,57.0,39.0,146.0,189.0,104.0,143.0,98.0,82.0,100.0,94.0,65.0,82.0,98.0,85.0,95.0,96.0,100.0,82.0,94.0,91.0,87.0,84.0,74.0,95.0,0.0,100.0,97.0,79.0]],"$M":[0,1,0,0,0,0]}}});
