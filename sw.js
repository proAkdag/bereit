// Erzeugt von baue_huelle.py, nicht von Hand ändern. Version = Hash über alle Dateien und diesen Worker.
// Update-Weg nach dem Muster von Stundenverlauf und Kladde (Zero 28.11.: „Muster übernehmen“): Der Worker liefert immer
// die freigegebene Fassung. Eine neue wird im Hintergrund geladen und erst benutzt, wenn jemand „Aktualisieren“ tippt.
const CACHE = 'begleiter-a8be57d58484';
const FAMILIE = 'begleiter-';
const ZEIGER = 'bereit-zeiger';          // eigener Cache, beginnt nicht mit FAMILIE: das Aufräumen lässt ihn stehen
const DATEIEN = [
  "./",
  "./app.css",
  "./app.mjs",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./maskottchen.mjs",
  "./saetze.json",
  "./schrift.css",
  "./ton.mjs",
  "./ton/dylan/bereit.mp3",
  "./ton/dylan/f_allein.mp3",
  "./ton/dylan/f_erst.mp3",
  "./ton/dylan/f_gruppe.mp3",
  "./ton/dylan/f_zweit.mp3",
  "./ton/dylan/form_frage.mp3",
  "./ton/dylan/k_atmen.mp3",
  "./ton/dylan/k_hoer.mp3",
  "./ton/dylan/k_nichts.mp3",
  "./ton/dylan/k_ruhig.mp3",
  "./ton/dylan/k_sicht.mp3",
  "./ton/dylan/k_tisch.mp3",
  "./ton/dylan/k_trinken.mp3",
  "./ton/dylan/konz_fertig.mp3",
  "./ton/dylan/konz_frage.mp3",
  "./ton/dylan/konz_machen.mp3",
  "./ton/dylan/m_anderes.mp3",
  "./ton/dylan/m_blatt.mp3",
  "./ton/dylan/m_buch.mp3",
  "./ton/dylan/m_buntstifte.mp3",
  "./ton/dylan/m_geodreieck.mp3",
  "./ton/dylan/m_heft.mp3",
  "./ton/dylan/m_ipad.mp3",
  "./ton/dylan/m_kleber.mp3",
  "./ton/dylan/m_kopfhoerer.mp3",
  "./ton/dylan/m_lineal.mp3",
  "./ton/dylan/m_mappe.mp3",
  "./ton/dylan/m_schere.mp3",
  "./ton/dylan/m_schreibzeug.mp3",
  "./ton/dylan/m_stift.mp3",
  "./ton/dylan/m_taschenrechner.mp3",
  "./ton/dylan/m_zirkel.mp3",
  "./ton/dylan/material_frage.mp3",
  "./ton/dylan/material_holen.mp3",
  "./ton/dylan/material_tisch.mp3",
  "./ton/dylan/o_anders.mp3",
  "./ton/dylan/o_blatt.mp3",
  "./ton/dylan/o_buch.mp3",
  "./ton/dylan/o_heft.mp3",
  "./ton/dylan/o_ipad.mp3",
  "./ton/dylan/o_mappe.mp3",
  "./ton/dylan/o_plakat.mp3",
  "./ton/dylan/ort_frage.mp3",
  "./ton/dylan/plan_hinweis.mp3",
  "./ton/dylan/start_hallo.mp3",
  "./ton/dylan/tisch_ja.mp3",
  "./ton/dylan/tisch_jetzt.mp3",
  "./ton/dylan/tisch_nein.mp3",
  "./ton/dylan/wahl_frage.mp3",
  "./ton/dylan/wahl_ich.mp3",
  "./ton/dylan/z_10.mp3",
  "./ton/dylan/z_15.mp3",
  "./ton/dylan/z_20.mp3",
  "./ton/dylan/z_25.mp3",
  "./ton/dylan/z_30.mp3",
  "./ton/dylan/z_40.mp3",
  "./ton/dylan/z_45.mp3",
  "./ton/dylan/z_5.mp3",
  "./ton/dylan/z_eigen.mp3",
  "./ton/dylan/z_unbekannt.mp3",
  "./ton/dylan/zeit_frage.mp3",
  "./ton/dylan/zeit_hinweis.mp3",
  "./ton/dylan/zeit_jetzt.mp3",
  "./ton/dylan/zeit_um.mp3",
  "./ton/sohee/bereit.mp3",
  "./ton/sohee/f_allein.mp3",
  "./ton/sohee/f_erst.mp3",
  "./ton/sohee/f_gruppe.mp3",
  "./ton/sohee/f_zweit.mp3",
  "./ton/sohee/form_frage.mp3",
  "./ton/sohee/k_atmen.mp3",
  "./ton/sohee/k_hoer.mp3",
  "./ton/sohee/k_nichts.mp3",
  "./ton/sohee/k_ruhig.mp3",
  "./ton/sohee/k_sicht.mp3",
  "./ton/sohee/k_tisch.mp3",
  "./ton/sohee/k_trinken.mp3",
  "./ton/sohee/konz_fertig.mp3",
  "./ton/sohee/konz_frage.mp3",
  "./ton/sohee/konz_machen.mp3",
  "./ton/sohee/m_anderes.mp3",
  "./ton/sohee/m_blatt.mp3",
  "./ton/sohee/m_buch.mp3",
  "./ton/sohee/m_buntstifte.mp3",
  "./ton/sohee/m_geodreieck.mp3",
  "./ton/sohee/m_heft.mp3",
  "./ton/sohee/m_ipad.mp3",
  "./ton/sohee/m_kleber.mp3",
  "./ton/sohee/m_kopfhoerer.mp3",
  "./ton/sohee/m_lineal.mp3",
  "./ton/sohee/m_mappe.mp3",
  "./ton/sohee/m_schere.mp3",
  "./ton/sohee/m_schreibzeug.mp3",
  "./ton/sohee/m_stift.mp3",
  "./ton/sohee/m_taschenrechner.mp3",
  "./ton/sohee/m_zirkel.mp3",
  "./ton/sohee/material_frage.mp3",
  "./ton/sohee/material_holen.mp3",
  "./ton/sohee/material_tisch.mp3",
  "./ton/sohee/o_anders.mp3",
  "./ton/sohee/o_blatt.mp3",
  "./ton/sohee/o_buch.mp3",
  "./ton/sohee/o_heft.mp3",
  "./ton/sohee/o_ipad.mp3",
  "./ton/sohee/o_mappe.mp3",
  "./ton/sohee/o_plakat.mp3",
  "./ton/sohee/ort_frage.mp3",
  "./ton/sohee/plan_hinweis.mp3",
  "./ton/sohee/start_hallo.mp3",
  "./ton/sohee/tisch_ja.mp3",
  "./ton/sohee/tisch_jetzt.mp3",
  "./ton/sohee/tisch_nein.mp3",
  "./ton/sohee/wahl_frage.mp3",
  "./ton/sohee/wahl_ich.mp3",
  "./ton/sohee/z_10.mp3",
  "./ton/sohee/z_15.mp3",
  "./ton/sohee/z_20.mp3",
  "./ton/sohee/z_25.mp3",
  "./ton/sohee/z_30.mp3",
  "./ton/sohee/z_40.mp3",
  "./ton/sohee/z_45.mp3",
  "./ton/sohee/z_5.mp3",
  "./ton/sohee/z_eigen.mp3",
  "./ton/sohee/z_unbekannt.mp3",
  "./ton/sohee/zeit_frage.mp3",
  "./ton/sohee/zeit_hinweis.mp3",
  "./ton/sohee/zeit_jetzt.mp3",
  "./ton/sohee/zeit_um.mp3",
  "./update.mjs"
];
// SHA-256 (hex) je Datei aus dem Bau: Ein Update übernimmt gleiche Dateien aus dem alten Cache und holt nur den Rest.
const SUMMEN = {
"./": "fe109039a173cfdd9d8aa95fab2ca23fad86b38fbdea7e448a52e441d3e793bf",
"./app.css": "262f6e357e9612133afe863610369b9ff491e33e2a6ab8b69b5942a036c6c956",
"./app.mjs": "8ea867ac67f1379e5b25720f17db08700f09603452126a630a56cee14773a682",
"./icon-180.png": "308db09cbe224ddd1a9d1394d3519fd151bf511d83cf0510eb347229f3da52fd",
"./icon-192.png": "30084a32ff1c0e74784ff625b825611b0ddfce0b853512312da0dca202fd1265",
"./icon-512.png": "823d36e6bc0270a42aebb3d3cd2a560301f2a5c899cc2b40c7879570630fb710",
"./index.html": "fe109039a173cfdd9d8aa95fab2ca23fad86b38fbdea7e448a52e441d3e793bf",
"./manifest.webmanifest": "5b59958a59f6e1daa3247e2c870df3bc4b5222c319cf552dcd6758cfe9b863b9",
"./maskottchen.mjs": "11520119d65373183c877cce69149daea44db2b64279ed4d44d5fcbd6353b17f",
"./saetze.json": "0ff33db05e3890fdf61134b1402535f577b05e23ca52a142deefb298c9018eb7",
"./schrift.css": "26108059eeeeb309eb922c5fd95fa57d5dbe4ec600c8ba56d3dcb850cdb65bc1",
"./ton.mjs": "cd242b691186c9925384a64aed3857920cf9e486d72152f6228c663693f41c7b",
"./ton/dylan/bereit.mp3": "958cbf5c7a7e4af7c3bb112b583f50b818270161a235d5abb2fa79ba922a705b",
"./ton/dylan/f_allein.mp3": "325d6caef5ac0a34730a28a5d9d489abb794adc90e9c9f8ba8a26e33e7fab298",
"./ton/dylan/f_erst.mp3": "f1be3ce96edf3dd87cb51b1b077048c9cf2c66ee23fc9e4ceabe9cbd15dbf3a4",
"./ton/dylan/f_gruppe.mp3": "a243b452c9de71758c3fe4417719542c4b0143e0b7e6b020efad68fd5b650f17",
"./ton/dylan/f_zweit.mp3": "ff60c2e99f6a1fe30b4a930080b04d35c048547dba825eebd3bde6f44c617010",
"./ton/dylan/form_frage.mp3": "d489b94956ce19d74deef818ab6ef5b6559b23e5944588a732bca4abe02db4ea",
"./ton/dylan/k_atmen.mp3": "58824e7dc8e1d1ce91e6316d29175e52f6f71d9feddcd12b902b19963fafd972",
"./ton/dylan/k_hoer.mp3": "d4c8cf0074e94aeedba59fd07ed0191a67ef84efa675970c9adb409ba71a3d52",
"./ton/dylan/k_nichts.mp3": "e7ec5bac586b54a75a04f892371cfe6a5594fb73b351947e96abc597d923f74f",
"./ton/dylan/k_ruhig.mp3": "3a860be752340251136c4ea903d11cb461caf107e687666e84ae2b7ef1f1cab5",
"./ton/dylan/k_sicht.mp3": "3bd28d20205e83120289940c030238aea877485fd53319510f4eb42628fbca19",
"./ton/dylan/k_tisch.mp3": "8558c2e112715064022b4daa1bb4d8af8211e69cd8f537dd5b5147273f86ad89",
"./ton/dylan/k_trinken.mp3": "89430d507f20945cf3cbc8358c0effd6a88dd19a124a8d62c3f089cd3382ecf8",
"./ton/dylan/konz_fertig.mp3": "9a545d406ce01546fdd7217394657326068e6a571cc3bb23103e5f5a21fc5677",
"./ton/dylan/konz_frage.mp3": "b51275fedabf359f55ff8dad5eda3e14e74021eda23fb485f45d08a3ebe4d82c",
"./ton/dylan/konz_machen.mp3": "5c284d8e1c3f97a1e6e41c60047ddaf7b4aa34d74dc35a6975af03ba4806a38c",
"./ton/dylan/m_anderes.mp3": "3e1a53b133a44536a59b1e8fd55e5742155465805ef2e84f20fa0f210cc26032",
"./ton/dylan/m_blatt.mp3": "9d8ee57878c1c863a02572a7330b1f2275815799957e135bb25ac5f838d8b9fd",
"./ton/dylan/m_buch.mp3": "f990693031892b49dedd2c8c6f50bc503a636b8bb3f749f248c14ef31781a70e",
"./ton/dylan/m_buntstifte.mp3": "4436fffbb49c8620ee067d6ed858619803ff10548195fa9be0607838fdaef1f8",
"./ton/dylan/m_geodreieck.mp3": "7c65268cdb8a9f0efa4efa5a216f1f56b31412d1881ff67b23625a7c652f8bab",
"./ton/dylan/m_heft.mp3": "edc45d992a15ac75ab9343fe8e7fc48e5ebf48b6e3de83de4b60d6a2d4564a07",
"./ton/dylan/m_ipad.mp3": "3c2d339fc8057d6ed602b1fefa8971850a164f02e74201407b2e408dd00cd6a3",
"./ton/dylan/m_kleber.mp3": "c13798cfde5d88f7dd97159ae9bff7cdda44577203e9ac29a665fd89bdde0185",
"./ton/dylan/m_kopfhoerer.mp3": "e55f915acf5a0f1bdc3b42e49658aa8c076dfb0913221e2340edf3f409c557c3",
"./ton/dylan/m_lineal.mp3": "7d5fe4c17f033affeb9392b82945e19704098b170805016c3a626938d5c1d59a",
"./ton/dylan/m_mappe.mp3": "f31a2706e67fd1e16f6344fb69a28d776ce9d763f7f922c56d19e115ddb6c992",
"./ton/dylan/m_schere.mp3": "a78009d339effc89f8df1e5b018540b37df28bf1dca7bb53fb56986385ec1766",
"./ton/dylan/m_schreibzeug.mp3": "b170aad95e4363412d260014d3c199e70d553e2456f41cd5c850379def21e5ec",
"./ton/dylan/m_stift.mp3": "e9653c2de3cfbf5a1d69e7ca4281d7a45d4603b12c2e0fbb91166b8dbf870530",
"./ton/dylan/m_taschenrechner.mp3": "7a1dd4e96475a2cd3e5846ccc07556848bf032fac0876531e11b0dbd433d5ed9",
"./ton/dylan/m_zirkel.mp3": "47b3f44005606ad7585b73390ae6ae8e4fb45315f6ffc6ec64462127527b52d7",
"./ton/dylan/material_frage.mp3": "208ecaa62fd08afd38fc6fb0e2600fd08f19bdd0ed1c41478ef1282a45b94850",
"./ton/dylan/material_holen.mp3": "956028164a542b43caa15a6e4d480489016a0d71cdb78f2621673b45cc10b892",
"./ton/dylan/material_tisch.mp3": "06ce58c4cf3a09ed5fe4390f400299a25282f1a66a01707af904d9cd20dfb826",
"./ton/dylan/o_anders.mp3": "666ac8e4fb9ec33b51aa8e101f6110c109e4a68fa14a018879b53e7e7d5dd0e3",
"./ton/dylan/o_blatt.mp3": "837ff6fa13453cb9661d36c8d068768de17b1d6e8ea41047eb4b6f62de3be534",
"./ton/dylan/o_buch.mp3": "928ef62854dc1f247b0b376ec41e691d9f92b2545e5e98a83b1cea3479a2a279",
"./ton/dylan/o_heft.mp3": "f0bfd96f834abb3fa20c8bd2d632eaff1e8ddc38eb8edd8702c8fcf8aa8a13a7",
"./ton/dylan/o_ipad.mp3": "57d9686ef988229559a747aefcb3937ab371a19f76764de1714064fa9f03ac62",
"./ton/dylan/o_mappe.mp3": "5984e37b103269ea0a311aecec443218956dd38582c7ec6e643e218a94ab54d5",
"./ton/dylan/o_plakat.mp3": "7fe712986d9dc8772b09dd76af08820d014843a007c4a07e141ea89c52c29990",
"./ton/dylan/ort_frage.mp3": "b878ec6402c12d6dcaa9127604b17f4dd40ffc9f465ab17713c84f8394be2ff4",
"./ton/dylan/plan_hinweis.mp3": "dcadaae3f95d0c5b20c8cf7324065eb77a2507d541250279bfa16ce1b8ddfe00",
"./ton/dylan/start_hallo.mp3": "6146ee686c8b5d3b4fbb7f360db04e8529d460157fe4de9a2e47096e8536bd4f",
"./ton/dylan/tisch_ja.mp3": "e26ecb315346cc7c45872bb248a78e474a754b9f3280526c7babc43a3b056a52",
"./ton/dylan/tisch_jetzt.mp3": "75e088fccf5b1a1cacdb65fc5df8a1f864f28390204cd85bc1acf68a815463c1",
"./ton/dylan/tisch_nein.mp3": "aab5b117dfb347af3068e3088ef93e652ea2bbd2f3b9b19cdff2d31884b056ea",
"./ton/dylan/wahl_frage.mp3": "f2889c787f9edaca7297a203080fda89bc176ae4e13b9410c44d0e220db142bc",
"./ton/dylan/wahl_ich.mp3": "67e1b37d60eefb8ad6a081f6af03026dd73d8f4f3ca0cf250376bb3f0193d6f9",
"./ton/dylan/z_10.mp3": "92f4baafe0c93bb9995fec247e2564da9bc95a4e93ff641158fbb08dfb652511",
"./ton/dylan/z_15.mp3": "84bc08c18865525e60d99929b2ade359099d934b764d0bef675e4cd1545b9fff",
"./ton/dylan/z_20.mp3": "a35bd1a4598746f4fb9debe8202b96aa526bbae9bc6e0c0b8951f0ac99c6f305",
"./ton/dylan/z_25.mp3": "81776187ac35b28adf6da4f38c539cbd3b0a85ce6cf0aabe5ddb4d16b7f1774d",
"./ton/dylan/z_30.mp3": "40ecbd7c033e5a5b7f3294398b2c5803b7f1d3ac251372ffc473971f54190732",
"./ton/dylan/z_40.mp3": "f854780a2f940dd2b48214a693beb5204f67bfa23352f5f33ae881ad1e576598",
"./ton/dylan/z_45.mp3": "6d9adb038d1de92da87810f6732f9ccf6e48c5c30c55c5e9f52173f3f19551fc",
"./ton/dylan/z_5.mp3": "e5f3503cec62dd9a2992dca78a3e42647f66d12aa0df5781a9e7074660e7a981",
"./ton/dylan/z_eigen.mp3": "e9e5ff2bd98fb393e1fdb7137173a1c71398ac4939ca561e0066a6c3183fdbd4",
"./ton/dylan/z_unbekannt.mp3": "c75acd47ecec3a6a51469a34834eeba963229ebc193f70297b980b3bb9c6ef2c",
"./ton/dylan/zeit_frage.mp3": "63772af328e1781a7278b51064f84f4285f7d00be271a5a5d0b348b65541cfe3",
"./ton/dylan/zeit_hinweis.mp3": "62d763ceb9295f2fc885650251bfd712645d2834544cf85af29473ae85bf69d9",
"./ton/dylan/zeit_jetzt.mp3": "d484eb9bba1d7af9e340ba60544449700cee0d270a2dc2af0d7d9edce4179275",
"./ton/dylan/zeit_um.mp3": "9d5b61c122933b257bad8d004522cfff0113065360b577892a48cb10a5c61113",
"./ton/sohee/bereit.mp3": "c9a33c8dc9f9ce3e3d020833318d5722db1050a92094c918fb4acf9905b5d6c8",
"./ton/sohee/f_allein.mp3": "d47696227df86764f82aaab3f6718557cca44ea56cd264194abb5e7109967fcb",
"./ton/sohee/f_erst.mp3": "d738f3d903326acc426ce34e19c6e6c4683ece09b7638c5ca83fb83b098c3846",
"./ton/sohee/f_gruppe.mp3": "61b8759ae67d84dc9c29e67286e3fe77aab57629a8ef09c6e96b4e22c8cba7b1",
"./ton/sohee/f_zweit.mp3": "2420a4a92a6a7c895815404e32fb556f6987b52cdaacbb17dd12b3a566bb733c",
"./ton/sohee/form_frage.mp3": "4e826b6918ba669144b22e63912816c32bc73230381541d46ccc7930b1af991b",
"./ton/sohee/k_atmen.mp3": "565a2b056aa537bf3c0fc811b79a0f47654428a9e408d86824898910ef29facf",
"./ton/sohee/k_hoer.mp3": "4b538fa915a237598cc94c9f8e5c4e831ad61af15319a5319bfaf44d689368db",
"./ton/sohee/k_nichts.mp3": "71d8c19f8c7ef767620cb655120f5db0a6a11a79f2a380ca97f9440cbe9ed783",
"./ton/sohee/k_ruhig.mp3": "421e37b8abe7df20d5cf967c63f092cac06793ea0238009922fd188e9d43e732",
"./ton/sohee/k_sicht.mp3": "80d43cf51ba6267e5a1a25e836e35f41026e52bdb427025d62214a9f70e37c72",
"./ton/sohee/k_tisch.mp3": "0931573a9b16da04996ce3dc91647741769ee3ed402e4b8a3265a5e899336d6c",
"./ton/sohee/k_trinken.mp3": "aa934979d7e682c69df7061fd727b311c4273626bcd239b36a3606c7eba0dc1e",
"./ton/sohee/konz_fertig.mp3": "6553db2e0d7b2a39f054aa9702a29a0242b76d853f04f05f103765a748447ce9",
"./ton/sohee/konz_frage.mp3": "8112c73c708c8c32a7744436d9ba7fb97115ba7b70a5529b770a9a26e9969061",
"./ton/sohee/konz_machen.mp3": "d0adf7c3572255653f0d8b5a2efc012b7317138c51bad550f583a725f4822f18",
"./ton/sohee/m_anderes.mp3": "6e84bab5ee7682a0eeb71d320602f921213969b07222ede92f8d5c5cd18ae4bc",
"./ton/sohee/m_blatt.mp3": "ce5c6426930fa68157f0ac9d4f63e7addac0755c61a2f47bba2b39a11a266ad6",
"./ton/sohee/m_buch.mp3": "dbef5176b2cc17e8e2b630ad4fd71bacb653fbf8118bbcb1b173dbce42130e3a",
"./ton/sohee/m_buntstifte.mp3": "cd2ef2a68e4092ddbbbf6f04f0d70bd690dc760e43c4258ebfb6d9ea22f0cde1",
"./ton/sohee/m_geodreieck.mp3": "9ec22e8841b8cada73a41d526adc2d9fba3b0ec6f555b078e4752e160623eba3",
"./ton/sohee/m_heft.mp3": "f1c0255621779d04435114db21ece3683e8f9cf25809e7facc60aa0a8fa8ebf9",
"./ton/sohee/m_ipad.mp3": "85a09f4e89bd4b8dd71bb7a726ddb7e08ad60972154472d49cc4ea0200a1069d",
"./ton/sohee/m_kleber.mp3": "f7e7157bbae5f28f899a6fa5f5fbc19d32755d3307c6b4e14c8217ffa8ce46d7",
"./ton/sohee/m_kopfhoerer.mp3": "8e6bfe0072a383eba1ab7122bde5668e9ffd127b8f65b8043d1bc18dba23ca21",
"./ton/sohee/m_lineal.mp3": "97b7e36abb2caf6c05ed6373b8a30fc141e3fe128ba99a093c5908a8371df640",
"./ton/sohee/m_mappe.mp3": "fde558d762da678d86ff301ed3afb6d1bd5693047bb7af495e43f5b0b5510b67",
"./ton/sohee/m_schere.mp3": "ca495e228a3f96ce2ac5d4185f9f466bfc16d4c6dfa3df026349ace6537a1503",
"./ton/sohee/m_schreibzeug.mp3": "44f9120eaa655680fcd55d44072f99b85d26bdda90a00237333e5e32290fe8c7",
"./ton/sohee/m_stift.mp3": "f668f5794f012c186bfbfadd126a60c2d3cb0375eb523a9c0b02f49d41561224",
"./ton/sohee/m_taschenrechner.mp3": "90b5f5c91fa74e90b64cf11962ee923668d33834fb06d61013bc2607c70b173f",
"./ton/sohee/m_zirkel.mp3": "1ee7467d5215d492f3578eadc417a896367ac1011e9ee05e8ee2c33da9971d14",
"./ton/sohee/material_frage.mp3": "383f1cfcf10b4e6975d92267db2692f715c11cdbadbbc7b211fdfa07390a3769",
"./ton/sohee/material_holen.mp3": "3b5fedbfffb0ff9ea4dc2c15098fc6d5c6c83eb038b05c80fd94dbeb0ce3e09e",
"./ton/sohee/material_tisch.mp3": "835009960427cf0c036c49de5242dec32d14b5d86fa209bb764a7f5e4eca8d0f",
"./ton/sohee/o_anders.mp3": "adcd4a7e9bc15bcedd8898f8fa81d488fbecf09816ef4696b472a068b75f9a14",
"./ton/sohee/o_blatt.mp3": "23b663feccbf964f8b528fb3252802d769f855f6f082f3ceea9833a20e123615",
"./ton/sohee/o_buch.mp3": "4396a1fc5b30beb59e3db89bc109071d8b8e02556d24055fe35699b4863b5538",
"./ton/sohee/o_heft.mp3": "afac6e02dd41fed26146daeb5b93a0535cd997f42cdb06a93c20633c893c29f4",
"./ton/sohee/o_ipad.mp3": "05eeb2070faaa7a2a029c19cdfdc94a4de8a3c313a565f0d132561097c30ccdf",
"./ton/sohee/o_mappe.mp3": "9d132dcb2d405da9c539236bbc4e35d69db09c018c1377210483ead8d58235a6",
"./ton/sohee/o_plakat.mp3": "1bd1dd97f144875c58f45f5cd5fa3b066d4c149a02b711a4a2ea22803d2f5d53",
"./ton/sohee/ort_frage.mp3": "8474b685f4ec0f85a14685454e4e88dc2a3cf7dd3b2360ea0e819cd831f45398",
"./ton/sohee/plan_hinweis.mp3": "4339a5e9c8afe7f402028516a360438dda6ae7ce40968b944cab6f123de359f1",
"./ton/sohee/start_hallo.mp3": "34e32c8779921a02490bb97e37ac2d8c893232751c50bbf9d89e7c0d7b9e04a6",
"./ton/sohee/tisch_ja.mp3": "9c2d5f694ccf41f980e4331b4f559919dd43c0c76ab38ba52dc0d395045f8c9f",
"./ton/sohee/tisch_jetzt.mp3": "f5619763416c19f637a9d712c1f39811f8968dfb03a078af82b318694b408ec3",
"./ton/sohee/tisch_nein.mp3": "596d7f5afa743e79981ad1fc86329c55eed39e5c47078f3d2c1fced3e1a51406",
"./ton/sohee/wahl_frage.mp3": "45a994c4149b3160f7a5dbcf8445adf1ecb49c2118c70c72c2f0bed93d1a3cbd",
"./ton/sohee/wahl_ich.mp3": "d48bdd726525ebaf8a777731ce68b1e56b6f6e65904de26a732aa7bc78a9ef0d",
"./ton/sohee/z_10.mp3": "ae8f095b5123e1b794ef2fd9ab67286d28455362bfa7b13511342c2fe6d82ee1",
"./ton/sohee/z_15.mp3": "d01484c6ac998c3a3ed65153103386094fe2e1d8dcf24646dc42c625283788fa",
"./ton/sohee/z_20.mp3": "1ab5c19129d903cbe4a58457166a511845dd879dc6bbf455e6f705274905eff2",
"./ton/sohee/z_25.mp3": "9064b02649944debe72972ba6ba1bb41aba3223d48ec318cf38dd5a45499c0cd",
"./ton/sohee/z_30.mp3": "6384bf4d4020c4ad76ba4f3080d3a1bdcba8fd4cdc7293a45ab437f7e8f3ff6c",
"./ton/sohee/z_40.mp3": "9c46a63378ec8438ea68d549cc0c21ce34777fddd62df69a25f11ac49ebbbf5c",
"./ton/sohee/z_45.mp3": "e974ec9863eb4b04f8e7b3f72c9ac8353140dfebb3339a9c8d9785bfdd1fc5fe",
"./ton/sohee/z_5.mp3": "1fb6bb3612d60e8e63d09e2d762e0299f42c23cf591146b29305678e95204175",
"./ton/sohee/z_eigen.mp3": "d6ba2ec3f4cc83ee3a8e35f73144eadd14a757a6147bf92c5f3b12bfe472baa8",
"./ton/sohee/z_unbekannt.mp3": "c2e46c2489e023ed168b51cbc0b1c4408ee533485819a8d1d07f9e389a3a111c",
"./ton/sohee/zeit_frage.mp3": "0dc0be4e71cc336732b2195c295d5971d2ef89201013619f6fc1f40e4376fb5e",
"./ton/sohee/zeit_hinweis.mp3": "489aff83808cc0804a03f1a7c2eb2f4e671e765eb1c9e270a9b41ba0309137a9",
"./ton/sohee/zeit_jetzt.mp3": "65d369b9e75ee74ea28163e1dda4047103e3186a7a38675b0b6839be827ceabb",
"./ton/sohee/zeit_um.mp3": "b17cf247d3a6489acc5126021a0fcc6470d4aeb79671493c2e083d60fcc23ed7",
"./update.mjs": "983c249e23cc0b6ab0ed9e229df4e7e41b4aa7d4032f315446a55dece32a1d2d"
};
async function freigegeben() {
  const r = await (await caches.open(ZEIGER)).match('./freigegeben');
  const name = r ? await r.text() : null;
  return name && (await caches.has(name)) ? name : null;
}
async function setzeFrei(name) { await (await caches.open(ZEIGER)).put('./freigegeben', new Response(name)); }
async function raeumeAlte(behalte) {
  const alle = await caches.keys();
  await Promise.all(alle.filter((k) => k.startsWith(FAMILIE) && !behalte.includes(k)).map((k) => caches.delete(k)));
}
async function sha256(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}
// Pages liefert die Bytes des Git-Blobs (pages_repo mit core.autocrlf: Text als LF). Der Bau schreibt LF; liefert ein
// anderer Weg doch CRLF, zählt auch diese Form, sonst sperrte er jedes Update (Muster Kladde/Stundenverlauf 17.12.).
// Text heißt wie bei Git: kein NUL, kein einzelnes CR.
function ohneCR(b) {
  if (b.subarray(0, 8000).includes(0)) return null;
  let crlf = 0;
  for (let i = 0; i < b.length; i++) if (b[i] === 13) { if (b[i + 1] === 10) crlf++; else return null; }
  if (!crlf) return null;
  const out = new Uint8Array(b.length - crlf);
  for (let i = 0, j = 0; i < b.length; i++) if (!(b[i] === 13 && b[i + 1] === 10)) out[j++] = b[i];
  return out;
}
async function passt(buf, soll) {
  if ((await sha256(buf)) === soll) return true;
  const lf = ohneCR(new Uint8Array(buf));
  return !!lf && (await sha256(lf)) === soll;
}
// Eine Antwort aus einem Cache der eigenen Familie, deren Bytes genau die Summe des Baus haben; sonst null.
// Jeder Fehler im Hash-Weg heißt nur: aus dem Netz holen.
async function ausVorrat(u, vorrat) {
  const soll = SUMMEN[u];
  if (!soll || !(self.crypto && crypto.subtle)) return null;
  for (const c of vorrat) {
    try {
      const r = await c.match(u);
      if (r && r.ok && (await passt(await r.clone().arrayBuffer(), soll))) return r;
    } catch (err) { /* nächster Cache */ }
  }
  return null;
}
// Netz: cache:'reload' holt vom Server, nie aus dem HTTP-Cache (GitHub Pages hält Dateien rund 10 Minuten).
// Nur eine 2xx-Antwort zählt (eine 404- oder Drosselseite käme sonst als Datei in den Cache), und mit Summe nur genau
// diese Bytes (Prüfer Arena B2: kurz nach dem Ausspielen kann das CDN noch die alte Datei liefern; dann scheitert dieser
// Versuch, der nächste holt neu). Ohne crypto.subtle wie bisher: jede 2xx-Antwort.
async function ausNetz(u) {
  const r = await fetch(new Request(u, { cache: 'reload' }));
  if (!r.ok) throw new Error('Precache ' + u + ': HTTP ' + r.status);
  const buf = await r.clone().arrayBuffer();   // Körper ganz lesen wie addAll: ein abgebrochener Abruf scheitert hier, vor dem Schreiben
  let gleich = true;
  if (SUMMEN[u] && self.crypto && crypto.subtle) { try { gleich = await passt(buf, SUMMEN[u]); } catch (err) { gleich = true; } }
  if (!gleich) throw new Error('Precache ' + u + ': Bytes passen nicht zur Summe');
  return r;
}
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    // Vorrat sind alle älteren Caches der Familie, auch eine geladene, nie freigegebene Zwischenfassung
    const namen = (await caches.keys()).filter((k) => k.startsWith(FAMILIE) && k !== CACHE);
    const vorrat = await Promise.all(namen.map((k) => caches.open(k)));
    // fail-closed wie addAll: erst alle Antworten sammeln, dann schreiben; ein Fehler verwirft die Installation
    const antworten = await Promise.all(DATEIEN.map(async (u) => [u, (await ausVorrat(u, vorrat)) || (await ausNetz(u))]));
    const c = await caches.open(CACHE);
    try {
      await Promise.all(antworten.map(([u, r]) => c.put(u, r)));
      // Prüfer Arena B1: „Aktualisieren“ in einer älteren Fassung kann diesen Cache mitten im Schreiben gelöscht haben.
      if (!(await caches.has(CACHE)) || (await (await caches.open(CACHE)).keys()).length < DATEIEN.length) throw new Error('Precache unvollständig');
    } catch (err) {
      if ((await freigegeben()) !== CACHE) await caches.delete(CACHE);   // kein halber Cache bleibt liegen
      throw err;
    }
    // erster Besuch oder Fassung ohne Zeiger (vor dem 28.11.): diese Fassung gilt sofort
    if (!(await freigegeben())) await setzeFrei(CACHE);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(freigegeben().then((frei) => raeumeAlte([CACHE, frei])).then(() => self.clients.claim()));
});
// „Aktualisieren“ (Prüfer Arena B1): nur freigeben, was vollständig da ist, und nur die bisher freigegebene Fassung räumen,
// nie eine, die gerade installiert. Weitere alte Caches räumt das nächste activate.
async function freigebenSicher(port) {
  const vorher = await freigegeben();
  if (!(await caches.has(CACHE))) { port.postMessage({ frei: vorher }); return; }
  await setzeFrei(CACHE);
  if (vorher && vorher !== CACHE) await caches.delete(vorher);
  port.postMessage({ frei: CACHE });
}
// Die Seite fragt, ob eine neuere Fassung bereitliegt; „Aktualisieren“ gibt die neueste frei
self.addEventListener('message', (e) => {
  const typ = e.data && e.data.typ, port = e.ports && e.ports[0];
  if (!port) return;
  if (typ === 'status') e.waitUntil(freigegeben().then((frei) => port.postMessage({ frei, neu: CACHE })));
  else if (typ === 'freigeben') e.waitUntil(freigebenSicher(port));
});
// Alles aus dem freigegebenen Speicher, auch die Seite: die App öffnet ohne WLAN und wartet nie auf das Netz
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open((await freigegeben()) || CACHE);
    const navi = e.request.mode === 'navigate';
    const treffer = (await c.match(e.request, { ignoreSearch: true })) || (navi ? await c.match('./index.html') : null);
    if (treffer) return treffer;
    try { return await fetch(e.request); }
    catch { return navi ? ((await c.match('./index.html')) || Response.error()) : Response.error(); }
  })());
});
