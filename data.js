// Bölge ve il bilgileri (yemek, bitki örtüsü, görülecek yerler)
window.BOLGELER = {
  "Marmara": {
    yemek: ["İnegöl ve Tekirdağ köftesi", "Balık çeşitleri (hamsi, lüfer, palamut)", "İskender kebap", "Pişmaniye", "Peynir helvası"],
    bitki: "Kıyılarda kızılçam ve maki çalıları; Istranca (Yıldız) Dağları'nda meşe ve kayın ormanları; Uludağ'ın yükseklerinde göknar ve karaçam. Kır çiçekleri bahar aylarında yoğundur.",
    gorulecek: ["Ayasofya ve Sultanahmet (İstanbul)", "Selimiye Camii (Edirne)", "Truva Antik Kenti ve Gelibolu Yarımadası (Çanakkale)", "Cumalıkızık köyü ve Uludağ (Bursa)", "Kaz Dağları kuzey yamaçları (Balıkesir)", "Ballıkayalar Tabiat Parkı (Kocaeli)"],
    ipucu: "Kaz Dağları, Uludağ ve Istranca ormanlarında çok sayıda orman kamp alanı vardır. Kuzey rüzgârı (poyraz) sert esebilir."
  },
  "Ege": {
    yemek: ["Zeytinyağlılar ve ot yemekleri (radika, şevketi bostan)", "Boyoz ve kumru (İzmir)", "Çöp şiş (Aydın)", "Çökertme kebabı (Muğla)", "Afyon kaymağı ve sucuğu", "Keşkek"],
    bitki: "Zeytinlikler, incir bahçeleri, kızılçam ve maki. Kaz Dağları'nda karaçam ve endemik bitkiler; Muğla'da dünyada çok az yerde kalan sığla (günlük) ağacı ormanları.",
    gorulecek: ["Efes Antik Kenti ve Şirince (İzmir)", "Bergama Akropolü (İzmir)", "Pamukkale ve Hierapolis (Denizli)", "Afrodisias (Aydın)", "Bodrum Kalesi ve Kaunos (Muğla)", "Sardes (Manisa)", "Frig Vadisi (Afyon, Kütahya, Eskişehir)"],
    ipucu: "Yaz aylarında çok sıcak ve yangın riski yüksektir; açık ateş yakmayın. İlkbahar ve sonbahar kamp için en iyi zamandır."
  },
  "Akdeniz": {
    yemek: ["Adana kebap ve şalgam", "Tantuni ve cezerye (Mersin)", "Künefe ve oruk (Hatay)", "Tahinli piyaz (Antalya)", "Maraş dondurması", "Isparta fırın kebabı ve gül reçeli"],
    bitki: "Kıyıda kızılçam, maki ve keçiboynuzu; Toros Dağları'nda sedir, karaçam ve ardıç ormanları. Kumluca ve Datça çevresinde yerli hurma (Phoenix theophrasti).",
    gorulecek: ["Olimpos ve Yanartaş (Antalya)", "Aspendos Tiyatrosu ve Perge (Antalya)", "Patara ve Kekova (Antalya)", "Likya Yolu yürüyüş parkuru", "Sagalassos (Burdur)", "Cennet ve Cehennem obrukları (Mersin)", "Antakya Arkeoloji Müzesi (Hatay)", "Köprülü Kanyon (Antalya)"],
    ipucu: "Toroslar'daki yaylalar yaz sıcağından kaçmak için iyidir. Kıyıda yaz aylarında orman yangını riski çok yüksektir."
  },
  "İç Anadolu": {
    yemek: ["Etli ekmek ve fırın kebabı (Konya)", "Mantı ve pastırma (Kayseri)", "Çibörek ve met helvası (Eskişehir)", "Testi kebabı (Nevşehir)", "Sivas köftesi", "Ankara tava"],
    bitki: "Bozkır (step) bitkileri: geven, kekik, adaçayı, yavşan otu. Dağlık yerlerde meşe ve karaçam koruları. Tuz Gölü çevresinde tuzcul bitkiler ve endemik türler.",
    gorulecek: ["Kapadokya, Göreme ve peri bacaları (Nevşehir)", "Derinkuyu ve Kaymaklı yeraltı şehirleri", "Ihlara Vadisi (Aksaray)", "Hattuşa (Çorum)", "Çatalhöyük ve Mevlana Müzesi (Konya)", "Anıtkabir (Ankara)", "Erciyes Dağı (Kayseri)"],
    ipucu: "Gece ile gündüz arasında sıcaklık farkı çok büyüktür; yazın bile geceleri kalın uyku tulumu gerekir."
  },
  "Karadeniz": {
    yemek: ["Hamsi tava ve hamsili pilav", "Kuymak / muhlama", "Akçaabat köftesi (Trabzon)", "Karalahana çorbası", "Bafra pidesi (Samsun)", "Leblebi (Çorum)", "Pestil ve köme (Gümüşhane)", "Safranbolu lokumu"],
    bitki: "Türkiye'nin en yoğun ormanları: kayın, ladin, göknar, kestane, kızılağaç. Orman gülleri, eğrelti otları, çay ve fındık bahçeleri. Yükseklerde yayla çayırları.",
    gorulecek: ["Sümela Manastırı ve Uzungöl (Trabzon)", "Ayder Yaylası ve Kaçkar Dağları (Rize)", "Karagöl ve Macahel (Artvin)", "Safranbolu evleri (Karabük)", "Amasya Kral Kaya Mezarları", "Yedigöller Milli Parkı (Bolu)", "Karaca Mağarası (Gümüşhane)", "Ilgarini Mağarası ve Valla Kanyonu (Kastamonu)"],
    ipucu: "Hava çok çabuk değişir, sis ve yağmur sık görülür. Sisli ormanda iz kaydını mutlaka açın."
  },
  "Doğu Anadolu": {
    yemek: ["Cağ kebabı (Erzurum)", "Kaz eti ve Kars kaşarı", "Van kahvaltısı ve otlu peynir", "Abdigör köftesi (Ağrı)", "Malatya kayısısı", "Erzincan tulum peyniri"],
    bitki: "Yüksek dağ çayırları ve yaylalar, meşe ormanları; Sarıkamış'ta sarıçam ormanı. Yazın dağ yamaçları rengârenk çiçeklerle kaplanır.",
    gorulecek: ["Ani Harabeleri (Kars)", "İshak Paşa Sarayı ve Ağrı Dağı (Ağrı)", "Akdamar Adası ve Muradiye Şelalesi (Van)", "Nemrut Krater Gölü (Bitlis)", "Çifte Minareli Medrese ve Palandöken (Erzurum)", "Munzur Vadisi (Tunceli)", "Arslantepe Höyüğü (Malatya)"],
    ipucu: "Kışlar çok sert ve uzundur. Yüksek rakımda gece sıcaklığı yazın da sıfıra yaklaşabilir. Çoban köpeklerine dikkat edin."
  },
  "Güneydoğu Anadolu": {
    yemek: ["Baklava ve beyran (Gaziantep)", "Çiğ köfte ve Urfa kebabı", "Kaburga dolması (Diyarbakır)", "Sembusek (Mardin)", "Büryan kebabı (Siirt)", "Kilis tava"],
    bitki: "Bozkır ve ova bitkileri, Antep fıstığı ve zeytin bahçeleri, bağlar. Dağlık doğu kesimlerinde meşe ormanları.",
    gorulecek: ["Göbeklitepe ve Balıklıgöl (Şanlıurfa)", "Nemrut Dağı (Adıyaman)", "Zeugma Mozaik Müzesi (Gaziantep)", "Halfeti (Şanlıurfa)", "Mardin eski şehir ve Dara Antik Kenti", "Diyarbakır Surları ve On Gözlü Köprü", "Hasankeyf (Batman)"],
    ipucu: "Yazın sıcaklık 40 dereceyi geçer; bol su taşıyın ve öğle saatlerinde yürümeyin. En iyi dönem ilkbahardır."
  }
};

// İl -> bölge ve bilinen yöresel lezzetler
window.ILLER = {
  "Adana":["Akdeniz","Adana kebap, şalgam"],"Adıyaman":["Güneydoğu Anadolu","Çiğ köfte"],"Afyonkarahisar":["Ege","Kaymak, sucuk, lokum"],
  "Ağrı":["Doğu Anadolu","Abdigör köftesi"],"Aksaray":["İç Anadolu",""],"Amasya":["Karadeniz","Amasya elması"],"Ankara":["İç Anadolu","Ankara tava"],
  "Antalya":["Akdeniz","Tahinli piyaz"],"Ardahan":["Doğu Anadolu","Kaz eti"],"Artvin":["Karadeniz","Muhlama, kestane balı"],"Aydın":["Ege","Çöp şiş, incir"],
  "Balıkesir":["Marmara","Höşmerim, Susurluk tostu ve ayranı"],"Bartın":["Karadeniz",""],"Batman":["Güneydoğu Anadolu",""],"Bayburt":["Karadeniz","Lor dolması"],
  "Bilecik":["Marmara",""],"Bingöl":["Doğu Anadolu",""],"Bitlis":["Doğu Anadolu","Büryan kebabı"],"Bolu":["Karadeniz",""],"Burdur":["Akdeniz","Burdur şiş"],
  "Bursa":["Marmara","İskender kebap, kestane şekeri, cantık"],"Çanakkale":["Marmara","Peynir helvası, Ezine peyniri"],"Çankırı":["İç Anadolu",""],
  "Çorum":["Karadeniz","Leblebi"],"Denizli":["Ege",""],"Diyarbakır":["Güneydoğu Anadolu","Kaburga dolması, karpuz"],"Düzce":["Karadeniz",""],
  "Edirne":["Marmara","Tava ciğer, badem ezmesi"],"Elazığ":["Doğu Anadolu","Harput köftesi"],"Erzincan":["Doğu Anadolu","Tulum peyniri"],
  "Erzurum":["Doğu Anadolu","Cağ kebabı"],"Eskişehir":["İç Anadolu","Çibörek, met helvası"],"Gaziantep":["Güneydoğu Anadolu","Baklava, beyran"],
  "Giresun":["Karadeniz","Fındık, karalahana çorbası"],"Gümüşhane":["Karadeniz","Pestil, köme"],"Hakkari":["Doğu Anadolu",""],"Hatay":["Akdeniz","Künefe, oruk"],
  "Iğdır":["Doğu Anadolu",""],"Isparta":["Akdeniz","Fırın kebabı, gül reçeli"],"İstanbul":["Marmara","Balık ekmek, midye dolma"],
  "İzmir":["Ege","Boyoz, kumru, İzmir köfte"],"Kahramanmaraş":["Akdeniz","Maraş dondurması, tarhana"],"Karabük":["Karadeniz","Safranbolu lokumu"],
  "Karaman":["İç Anadolu","Divle obruk peyniri"],"Kars":["Doğu Anadolu","Kaz eti, Kars kaşarı"],"Kastamonu":["Karadeniz","Siyez bulguru, banduma"],
  "Kayseri":["İç Anadolu","Mantı, pastırma"],"Kırıkkale":["İç Anadolu",""],"Kırklareli":["Marmara","Hardaliye"],"Kırşehir":["İç Anadolu",""],
  "Kilis":["Güneydoğu Anadolu","Kilis tava"],"Kocaeli":["Marmara","Pişmaniye"],"Konya":["İç Anadolu","Etli ekmek, fırın kebabı"],
  "Kütahya":["Ege","Cimcik"],"Malatya":["Doğu Anadolu","Kayısı"],"Manisa":["Ege","Mesir macunu, Manisa kebabı"],"Mardin":["Güneydoğu Anadolu","Sembusek"],
  "Mersin":["Akdeniz","Tantuni, cezerye"],"Muğla":["Ege","Çökertme kebabı"],"Muş":["Doğu Anadolu",""],"Nevşehir":["İç Anadolu","Testi kebabı"],
  "Niğde":["İç Anadolu","Niğde gazozu"],"Ordu":["Karadeniz","Fındık"],"Osmaniye":["Akdeniz","Yer fıstığı"],"Rize":["Karadeniz","Muhlama, çay"],
  "Sakarya":["Marmara","Islama köfte"],"Samsun":["Karadeniz","Bafra pidesi"],"Siirt":["Güneydoğu Anadolu","Büryan kebabı"],"Sinop":["Karadeniz","Sinop mantısı"],
  "Sivas":["İç Anadolu","Sivas köftesi"],"Şanlıurfa":["Güneydoğu Anadolu","Çiğ köfte, Urfa kebabı"],"Şırnak":["Güneydoğu Anadolu",""],
  "Tekirdağ":["Marmara","Tekirdağ köftesi"],"Tokat":["Karadeniz","Tokat kebabı"],"Trabzon":["Karadeniz","Akçaabat köftesi, kuymak, hamsi"],
  "Tunceli":["Doğu Anadolu",""],"Uşak":["Ege","Tarhana"],"Van":["Doğu Anadolu","Van kahvaltısı, otlu peynir"],"Yalova":["Marmara",""],
  "Yozgat":["İç Anadolu","Arabaşı çorbası"],"Zonguldak":["Karadeniz",""]
};
