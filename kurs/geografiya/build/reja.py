# -*- coding: utf-8 -*-
"""O'quv reja: modullar, darslar va spetsifikatsiyaga bog'lanish (yagona manba)."""

SECTIONS = {
    1: ("Geografiyaning boshlang‘ich kursi", 5),
    2: ("Materiklar va okeanlar tabiiy geografiyasi", 6),
    3: ("O‘rta Osiyo va O‘zbekiston tabiiy geografiyasi", 5),
    4: ("O‘zbekistonning iqtisodiy va ijtimoiy geografiyasi", 5),
    5: ("Jahon iqtisodiy va ijtimoiy geografiyasi", 6),
    6: ("Amaliy geografiya", 2),
    7: ("Geografik masalalar", 3),
    8: ("Grafik materiallar", 3),
    9: ("Kasb standarti", 5),
    10: ("Pedagogik mahorat", 10),
}

MODULES = [
    ("M1", "Boshlang‘ich kurs va geografik qobiq", [1]),
    ("M2", "Materiklar va okeanlar", [2]),
    ("M3", "O‘rta Osiyo va O‘zbekiston tabiiy geografiyasi", [3]),
    ("M4", "O‘zbekistonning iqtisodiy va ijtimoiy geografiyasi", [4]),
    ("M5", "Jahon iqtisodiy va ijtimoiy geografiyasi, amaliy geografiya", [5, 6]),
    ("M6", "Geografik masalalar va grafik materiallar", [7, 8]),
    ("M7", "Kasb standarti, pedagogik mahorat va geografiya o‘qitish metodikasi", [9, 10]),
    ("M8", "Takrorlash va yakuniy tayyorgarlik", list(range(1, 11))),
]

# (dars ID, nomi, spetsifikatsiya bo'limi, band, daqiqa)
LESSONS = [
    ("M1-D1", "Geografiya fani, uning tarmoqlari va rivojlanishi", 1, "1.1", 15),
    ("M1-D2", "Quyosh sistemasi, Yerning shakli va harakatlari", 1, "1.2", 25),
    ("M1-D3", "Litosfera va relyef: ichki va tashqi kuchlar", 1, "1.2", 20),
    ("M1-D4", "Atmosfera, gidrosfera, biosfera va geografik qobiq qonuniyatlari", 1, "1.2", 25),
    ("M2-D1", "Dunyo okeani: tarkibi, chuqurligi, okean tubi relyefi", 2, "2.1", 20),
    ("M2-D2", "Okean suvlarining xususiyatlari va harakati", 2, "2.1", 20),
    ("M2-D3", "Janubiy materiklar: Afrika, Janubiy Amerika, Avstraliya, Antarktida", 2, "2.2", 25),
    ("M2-D4", "Shimoliy materiklar: Yevrosiyo va Shimoliy Amerika", 2, "2.2", 25),
    ("M3-D1", "O‘rta Osiyo va O‘zbekistonning geografik o‘rni, geologiyasi va relyefi", 3, "3.1", 20),
    ("M3-D2", "O‘rta Osiyo va O‘zbekiston iqlimi", 3, "3.1", 20),
    ("M3-D3", "Ichki suvlar: daryolar, ko‘llar, Orol muammosi", 3, "3.1", 20),
    ("M3-D4", "Tuproq, o‘simlik, tabiat zonalari va tabiiy geografik okruglar", 3, "3.1", 20),
    ("M4-D1", "O‘zbekistonning geografik o‘rni, ma’muriy-hududiy tuzilishi va aholisi", 4, "4.1", 20),
    ("M4-D2", "Sanoat va yoqilg‘i-energetika majmuasi", 4, "4.1", 20),
    ("M4-D3", "Qishloq xo‘jaligi, transport va tashqi iqtisodiy aloqalar", 4, "4.1", 20),
    ("M4-D4", "Iqtisodiy rayonlar va regional tavsif", 4, "4.1", 25),
    ("M5-D1", "Dunyoning siyosiy xaritasi va davlat tuzilishi", 5, "5.1", 15),
    ("M5-D2", "Jahon tabiiy resurslari va global ekologik muammolar", 5, "5.2", 20),
    ("M5-D3", "Jahon aholisi: soni, tarkibi, joylashuvi, urbanizatsiya", 5, "5.3", 20),
    ("M5-D4", "Jahon xo‘jaligi tarmoqlari va mamlakatlar ixtisoslashuvi", 5, "5.3", 20),
    ("M5-D5", "Amaliy geografiya: tadqiqotlar, geosiyosat, global muammolar", 6, "6.1", 20),
    ("M6-D1", "Masshtab, masofa, azimut va geografik koordinatalar", 7, "7.1", 25),
    ("M6-D2", "Vaqt va Quyosh: soat mintaqalari, Quyosh nurining tushish burchagi", 7, "7.1", 25),
    ("M6-D3", "Harorat, bosim, namlik, daryo nishabligi va sho‘rlik masalalari", 7, "7.1", 25),
    ("M6-D4", "Iqtisodiy geografik masalalar: zichlik, o‘sish, urbanizatsiya", 7, "7.2", 20),
    ("M6-D5", "Grafik materiallar: xarita, klimatogramma, diagramma, profil", 8, "8.1", 25),
    ("M7-D1", "O‘qituvchi kasb standarti: rejalashtirish, baholash, hamkorlik", 9, "1.1 (KS)", 20),
    ("M7-D2", "Umumiy pedagogika: didaktik tamoyillar, dars turlari, tarbiya", 10, "2.1", 20),
    ("M7-D3", "Pedagogik mahorat: etika, qobiliyatlar, sinf rahbari", 10, "2.1", 20),
    ("M7-D4", "Ta’lim texnologiyalari", 10, "2.1", 20),
    ("M7-D5", "Geografiya o‘qitish metodikasi", 10, "2.2", 20),
    ("M8-D1", "Imtihon strategiyasi: vaqt, Y2/Y3 topshiriqlar, tekshirish", 0, "barcha", 15),
    ("M8-D2", "Hisob-kitobli topshiriqlar: yakuniy takrorlash", 7, "7.1–7.2, 8.1", 25),
    ("M8-D3", "Tipik xatolar va mavzular o‘rtasidagi bog‘liqlik", 0, "barcha", 20),
]
