// Kara avcılığı (bölgesel) ve deniz balıkçılığı
window.KARA_AV = {
  "Marmara":{tur:["Yaban domuzu","Yaban tavşanı","Bıldırcın","Çulluk (göç dönemi)","Yaban ördekleri ve kazlar (göl ve sulak alanlarda)","Üveyik"],
    yer:"Trakya ormanları, Istranca, Kaz Dağları ve Uludağ etekleri; Manyas ve Uluabat çevresindeki sulak alanların izin verilen kısımları"},
  "Ege":{tur:["Yaban domuzu","Kınalı keklik","Yaban tavşanı","Bıldırcın","Çulluk","Üveyik"],
    yer:"Kaz Dağları, Madran ve Bozdağlar, Menteşe dağları, iç kesimlerin makilik ve tarlaları"},
  "Akdeniz":{tur:["Yaban domuzu","Kınalı keklik","Yaban tavşanı","Bıldırcın","Çulluk","Yaban keçisi (yalnızca av turizmi kapsamında, kotayla)"],
    yer:"Toros Dağları, iç kesimlerin tarla ve makilikleri"},
  "İç Anadolu":{tur:["Yaban tavşanı","Kınalı keklik","Bıldırcın","Yaban domuzu","Yaban ördekleri ve kazlar","Üveyik"],
    yer:"Bozkır, tarla kenarları, kayalık tepeler; baraj ve göl kenarlarının izin verilen kısımları"},
  "Karadeniz":{tur:["Yaban domuzu","Çulluk (sonbahar göçü)","Bıldırcın","Yaban tavşanı","Dağ keçisi (yalnızca av turizmi kapsamında, kotayla)"],
    yer:"Kıyı ardındaki ormanlar, fındık bahçeleri çevresi, yüksek yaylalar"},
  "Doğu Anadolu":{tur:["Yaban tavşanı","Kınalı keklik","Bıldırcın","Yaban domuzu","Yaban ördekleri","Yaban keçisi (yalnızca av turizmi kapsamında, kotayla)"],
    yer:"Dağ yamaçları, yaylalar, ova ve sazlıkların izin verilen kısımları"},
  "Güneydoğu Anadolu":{tur:["Kınalı keklik","Yaban tavşanı","Bıldırcın","Yaban domuzu"],
    yer:"Taşlık tepeler, tarla ve bağ kenarları"}
};
window.KORUNAN = "Ayı, vaşak, ceylan, yaban keçisi (av turizmi dışında), toy kuşu, kartallar ve diğer yırtıcı kuşlar, flamingo, kelaynak ve kuğu gibi türler koruma altındadır, avlanmaz. Hangi türün korunduğu her av döneminde Merkez Av Komisyonu kararında yazar.";

// Denizi olan iller -> denizler
window.IL_DENIZ = {
  "Kırklareli":["Karadeniz"],"İstanbul":["Karadeniz","Marmara"],"Kocaeli":["Karadeniz","Marmara"],"Sakarya":["Karadeniz"],"Düzce":["Karadeniz"],
  "Zonguldak":["Karadeniz"],"Bartın":["Karadeniz"],"Kastamonu":["Karadeniz"],"Sinop":["Karadeniz"],"Samsun":["Karadeniz"],"Ordu":["Karadeniz"],
  "Giresun":["Karadeniz"],"Trabzon":["Karadeniz"],"Rize":["Karadeniz"],"Artvin":["Karadeniz"],
  "Tekirdağ":["Marmara"],"Yalova":["Marmara"],"Bursa":["Marmara"],"Balıkesir":["Marmara","Ege"],"Çanakkale":["Marmara","Ege"],
  "Edirne":["Ege"],"İzmir":["Ege"],"Aydın":["Ege"],"Muğla":["Ege","Akdeniz"],
  "Antalya":["Akdeniz"],"Mersin":["Akdeniz"],"Adana":["Akdeniz"],"Hatay":["Akdeniz"]
};
window.DENIZ = {
  "Karadeniz":{tur:["Hamsi (kış)","İstavrit","Mezgit","Barbunya","Kalkan (ilkbahar ve sonbahar; boy sınırına dikkat)","Lüfer ve palamut (sonbahar göçü)","Kefal","Levrek"],
    yontem:["Çapari: çok iğneli takımla iskele ve mendirekten (istavrit, hamsi)","Kıyıdan uzağa atma, yani surf (mezgit, barbunya, kalkan)","Zoka ve maket balıkla spin (lüfer, palamut, levrek)","Şamandıralı olta (kefal)"],
    yem:["İstavrit: çapari, küçük karides parçası","Mezgit ve barbunya: deniz kurdu, karides, midye","Lüfer ve palamut: sardalya fileto, aparatlı zoka, kaşık","Kefal: ekmek hamuru","Levrek: canlı karides, maket balık"]},
  "Marmara":{tur:["İstavrit","Lüfer (sonbaharda Boğaz ve kıyılar)","Palamut ve torik","Çinekop","Kolyoz","Mezgit","İzmarit","İstrongilos","Kefal","Levrek","Sardalya"],
    yontem:["Çapari (istavrit, kolyoz, sardalya)","Yemli lüfer takımı veya zoka ile spin (lüfer, çinekop, palamut)","Hafif takımla kıyı balıkçılığı (izmarit, istrongilos, mırmır)","Şamandıralı olta (kefal)"],
    yem:["Lüfer ve çinekop: sardalya veya hamsi fileto, aparatlı zoka","İstavrit: çapari, karides","İzmarit ve istrongilos: karides, midye, boru kurdu","Kefal: ekmek hamuru","Levrek: canlı karides, maket balık"]},
  "Ege":{tur:["Çipura","Levrek","Sargoz","Karagöz","Mırmır","İsparoz","Kupes","Kefal","Barbunya","Kalamar ve ahtapot"],
    yontem:["Kıyıdan uzağa atma, yani surf (çipura, mırmır, barbunya)","Hafif takımla kayalık kıyılarda olta (sargoz, karagöz, isparoz)","Maket balık ve silikonla spin (levrek)","Kalamar zokası ile gece kalamar avı","Şamandıralı olta (kefal, kupes)"],
    yem:["Çipura: yengeç, midye, boru kurdu","Sargoz ve karagöz: karides, boru kurdu, midye","Mırmır: kum kurdu","Levrek: canlı karides, maket balık","Kalamar: renkli kalamar zokası (gece, ışık altında)"]},
  "Akdeniz":{tur:["Akya ve lambuka (göç dönemlerinde)","Çipura","Levrek","Sargoz","Kupes","Kefal","Barakuda","Mercan","Kalamar"],
    yontem:["Jig, maket balık ve yüzey yemiyle spin (akya, lambuka, barakuda)","Kıyıdan uzağa atma, yani surf (çipura, mercan)","Hafif takımla kayalık kıyı balıkçılığı (sargoz, kupes)","Kalamar zokası ile gece kalamar avı"],
    yem:["Akya ve lambuka: canlı kefal veya istavrit, yüzey maketi, metal jig","Çipura: yengeç, midye, karides","Sargoz ve kupes: karides, ekmek hamuru","Mercan: kalamar parçası, karides"]}
};
