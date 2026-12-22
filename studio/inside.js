/* Wellness Studio: What's Inside. One side the drink as it is sold, the other side the same bottle with every ingredient
   separated out and measured. Runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  function bi(en, hi) { return '<span class="en">' + en + '</span><span class="hi" lang="hi">' + hi + '</span>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function fmtG(g) { return g >= 10 ? Math.round(g) + ' g' : g >= 1 ? r1(g) + ' g' : Math.round(g * 1000) + ' mg'; }

  /* Amounts are per 100 ml of the drink. "g" is grams by weight in the drink, "bulk" turns grams into the space the
     ingredient takes up when you pour it out on its own (sugar crystals are lighter than water, pulp is about the same).
     est: the label does not print this amount; we show a typical value and mark it with ~ */
  var P = {
    coke: {
      name: ['Coke', 'कोक'], kind: ['Carbonated soft drink', 'कार्बोनेटेड सॉफ्ट ड्रिंक'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#3a1c10', liquid2: '#5b2a14', label: '#d4202a', labelInk: '#fff', cap: '#c8102e', fizz: true },
      src: [['Coca-Cola India, official product page','https://www.coca-cola.com/in/en/brands/coca-cola/products-coca-cola']],
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, colour (150d), natural flavouring substances',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, रंग (150d), प्राकृतिक फ्लेवरिंग पदार्थ',
      kcal: 44, sugar: 10.6, added: 10.6,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93.3, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle. Filtered water, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा। साफ़ पानी, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.6, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई चीनी है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .03, est: 1, n: ['Phosphoric acid (338)', 'फॉस्फोरिक एसिड (338)'], w: ['Gives the sharp bite. It is why cola is as acidic as lemon juice.', 'तीखा स्वाद देता है। इसी से कोला नींबू के रस जितना खट्टा (एसिडिक) होता है।'] },
        { k: 'colour', c: '#6b3415', g: .1, est: 1, n: ['Caramel colour (150d)', 'कैरमल रंग (150d)'], w: ['Makes it dark brown. Made by heating sugar with other chemicals.', 'गहरा भूरा रंग देता है। चीनी को दूसरे रसायनों के साथ गर्म करके बनता है।'] },
        { k: 'caff', c: '#b5838d', g: .0087, n: ['Caffeine', 'कैफ़ीन'], w: ['A mild stimulant, the same one in tea and coffee.', 'हल्का उत्तेजक, वही जो चाय और कॉफ़ी में होता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['A secret mix of plant extracts and oils in tiny amounts.', 'पौधों के अर्क और तेलों का गुप्त मिश्रण, बहुत थोड़ी मात्रा में।'] }
      ]
    },
    frooti: {
      name: ['Frooti', 'फ्रूटी'], kind: ['Mango drink (not juice)', 'मैंगो ड्रिंक (जूस नहीं)'], packs: [160, 300, 600], def: 300,
      look: { liquid: '#f6a21a', liquid2: '#fbbf3c', label: '#2f9e44', labelInk: '#fff', cap: '#f08c00', fizz: false },
      src: [['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8902579100025/frooti-mango-drink-parle-international'],['Zepto listing','https://www.zepto.com/pn/frooti-mango-fruit-juice/pvid/80c00d69-d2b9-45f6-aac9-2771dc94683f']],
      note: ['Not verified: the official Parle Agro page has no ingredient list or nutrition table. A Zepto listing for the 1.8 L pack shows 62.9 kcal, 15.6 g sugar and 14.2 g added sugar per 100 ml; one Instamart listing shows 26.5% mango pulp. Check your pack.', 'जांचा नहीं जा सका: आधिकारिक Parle Agro पेज पर सामग्री सूची या पोषण तालिका नहीं है। 1.8 L पैक की Zepto लिस्टिंग में प्रति 100 ml 62.9 kcal, 15.6 g चीनी और 14.2 g ऊपर से मिलाई चीनी है; एक Instamart लिस्टिंग में 26.5% आम का गूदा है। अपना पैक देखें।'],
      label: 'Water, sugar, mango pulp (19.5%), acidity regulator (330), antioxidant (300), preservative (211), added flavours',
      labelHi: 'पानी, चीनी, आम का गूदा (19.5%), अम्लता नियामक (330), एंटीऑक्सिडेंट (300), प्रिज़र्वेटिव (211), मिलाए गए फ्लेवर',
      kcal: 65, sugar: 15.5, added: 13.3,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 72.9, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient, more than the mango.', 'सबसे बड़ा हिस्सा, आम से भी ज़्यादा।'] },
        { k: 'pulp', c: '#f59f00', g: 19.5, bulk: 1 / 1.05, n: ['Mango pulp', 'आम का गूदा'], w: ['The real fruit part: about one fifth of the drink. It also brings about 2 g of natural sugar per 100 ml.', 'असली फल वाला हिस्सा: ड्रिंक का लगभग पांचवां भाग। इसमें प्रति 100 ml लगभग 2 g प्राकृतिक चीनी भी होती है।'] },
        { k: 'sugar', c: '#ffffff', g: 13.3, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Sugar added on top of the mango\'s own sugar.', 'आम की अपनी मिठास के ऊपर से डाली गई चीनी।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep. Found naturally in lemons.', 'खट्टापन देता है और ड्रिंक को टिकाता है। नींबू में अपने आप होता है।'] },
        { k: 'vitc', c: '#ffd8a8', g: .02, est: 1, n: ['Vitamin C (300)', 'विटामिन C (300)'], w: ['Added as an antioxidant so the colour and taste do not spoil.', 'एंटीऑक्सिडेंट के रूप में, ताकि रंग और स्वाद खराब न हो।'] },
        { k: 'pres', c: '#a5d8ff', g: .012, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast. The legal limit is shown.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव। कानूनी सीमा दिखाई गई है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Mango flavouring to make it taste stronger than the pulp alone.', 'आम का फ्लेवर, ताकि स्वाद सिर्फ़ गूदे से ज़्यादा तेज़ लगे।'] }
      ]
    },
    thums: {
      name: ['Thums Up', 'थम्स अप'], kind: ['Strong cola', 'तेज़ कोला'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#2a140b', liquid2: '#4a2212', label: '#1d3f8f', labelInk: '#fff', cap: '#1d3f8f', fizz: true },
      src: [['Coca-Cola India, official product page','https://www.coca-cola.com/in/en/brands/thums-up/products-thums-up']],
      note: ['The official page lists caffeine but gives no amount; the caffeine shown is a typical value.', 'आधिकारिक पेज पर कैफ़ीन लिखा है पर मात्रा नहीं; दिखाई गई कैफ़ीन सामान्य मात्रा है।'],
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, permitted natural colour (150d), added flavours (natural, nature-identical and artificial cola flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, अनुमत प्राकृतिक रंग (150d), मिलाए गए फ्लेवर (प्राकृतिक, प्रकृति-समान और कृत्रिम कोला फ्लेवरिंग पदार्थ)',
      kcal: 42, sugar: 10.4, added: 10.4,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93.5, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.4, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .03, est: 1, n: ['Phosphoric acid (338)', 'फॉस्फोरिक एसिड (338)'], w: ['The sharp bite. Makes the drink very acidic, hard on teeth.', 'तीखा स्वाद। ड्रिंक को बहुत एसिडिक बनाता है, दांतों के लिए नुकसानदेह।'] },
        { k: 'colour', c: '#6b3415', g: .1, est: 1, n: ['Caramel colour (150d)', 'कैरमल रंग (150d)'], w: ['The dark brown colour.', 'गहरा भूरा रंग।'] },
        { k: 'caff', c: '#b5838d', g: .0083, est: 1, n: ['Caffeine', 'कैफ़ीन'], w: ['A mild stimulant, the same one in tea and coffee.', 'हल्का उत्तेजक, वही जो चाय और कॉफ़ी में होता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['A cola flavour mix with a spicier, stronger taste.', 'कोला फ्लेवर का मिश्रण, ज़्यादा तीखा और तेज़ स्वाद।'] }
      ]
    },
    sprite: {
      name: ['Sprite', 'स्प्राइट'], kind: ['Lemon-lime soda', 'नींबू-लाइम सोडा'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#dcefc9', liquid2: '#eaf6dd', label: '#00843d', labelInk: '#fff', cap: '#00843d', fizz: true },
      src: [['Coca-Cola India, official product page','https://www.coca-cola.com/in/en/brands/sprite/products']],
      label: 'Carbonated water, sugar, acidity regulators (330, 331(iii)), preservative (211), flavours (natural flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331(iii)), प्रिज़र्वेटिव (211), फ्लेवर (प्राकृतिक फ्लेवरिंग पदार्थ)',
      kcal: 49, sugar: 11.7, added: 11.7,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 92.1, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 11.7, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, a little more than in cola.', 'सादी चीनी, कोला से थोड़ी ज़्यादा।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .15, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The lemony sour taste.', 'नींबू जैसा खट्टा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331(iii))', 'सोडियम साइट्रेट (331(iii))'], w: ['Softens the sourness and keeps the taste steady.', 'खट्टेपन को हल्का करता है और स्वाद एक जैसा रखता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Lemon and lime flavouring.', 'नींबू और लाइम का फ्लेवर।'] }
      ]
    },
    maaza: {
      name: ['Maaza', 'माज़ा'], kind: ['Mango drink (not juice)', 'मैंगो ड्रिंक (जूस नहीं)'], packs: [135, 250, 600], def: 250,
      look: { liquid: '#ee8a0c', liquid2: '#f7a823', label: '#f5c518', labelInk: '#1b5e20', cap: '#2b8a3e', fizz: false },
      src: [['Coca-Cola India, official page','https://www.coca-cola.com/in/en/brands/maaza']],
      label: 'Water, mango pulp (18.8%; 14% of the pulp is Alphonso), cane sugar, acidity regulators (330, 331(iii)), antioxidant (vitamin C), preservative (202), colour (110), mango flavours (natural, nature-identical and artificial flavouring substances)',
      labelHi: 'पानी, आम का गूदा (18.8%; गूदे का 14% अल्फांसो), गन्ने की चीनी, अम्लता नियामक (330, 331(iii)), एंटीऑक्सिडेंट (विटामिन C), प्रिज़र्वेटिव (202), रंग (110), आम के फ्लेवर (प्राकृतिक, प्रकृति-समान और कृत्रिम फ्लेवरिंग पदार्थ)',
      kcal: 63, sugar: 14.9, added: 13.3,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 73.6, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient, about three quarters of the drink.', 'सबसे बड़ा हिस्सा, ड्रिंक का लगभग तीन-चौथाई।'] },
        { k: 'pulp', c: '#f59f00', g: 18.8, bulk: 1 / 1.05, n: ['Mango pulp', 'आम का गूदा'], w: ['The real fruit part; 14% of the pulp is Alphonso mango. It brings about 1.6 g of natural sugar per 100 ml.', 'असली फल वाला हिस्सा; गूदे का 14% अल्फांसो आम। इसमें प्रति 100 ml लगभग 1.6 g प्राकृतिक चीनी होती है।'] },
        { k: 'sugar', c: '#ffffff', g: 13.3, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Cane sugar added on top of the mango’s own sugar.', 'आम की अपनी मिठास के ऊपर से डाली गई चीनी।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep.', 'खट्टापन देता है और ड्रिंक को टिकाता है।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331(iii))', 'सोडियम साइट्रेट (331(iii))'], w: ['Balances the sourness.', 'खट्टेपन को संतुलित करता है।'] },
        { k: 'vitc', c: '#ffd8a8', g: .02, est: 1, n: ['Vitamin C (300)', 'विटामिन C (300)'], w: ['An antioxidant so the colour and taste do not spoil.', 'एंटीऑक्सिडेंट, ताकि रंग और स्वाद खराब न हो।'] },
        { k: 'pres', c: '#a5d8ff', g: .03, est: 1, n: ['Potassium sorbate (202)', 'पोटैशियम सॉर्बेट (202)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'colour', c: '#ff922b', g: .005, est: 1, n: ['Sunset yellow (110)', 'सनसेट येलो (110)'], w: ['A synthetic colour that makes the drink a brighter mango yellow. Limited by law.', 'कृत्रिम रंग जो ड्रिंक को ज़्यादा चमकीला आम-पीला बनाता है। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Natural, nature-identical and artificial mango flavouring.', 'प्राकृतिक, प्रकृति-समान और कृत्रिम आम का फ्लेवर।'] }
      ]
    },
    real: {
      name: ['Real Fruit Power', 'रियल फ्रूट पावर'], kind: ['Mixed fruit juice drink', 'मिक्स्ड फ्रूट जूस ड्रिंक'], packs: [180, 1000], def: 180,
      look: { liquid: '#f8b73a', liquid2: '#fbc95a', label: '#e8590c', labelInk: '#fff', cap: '#e8590c', fizz: false },
      src: [['Dabur, official page (fruit names only)','https://www.dabur.com/our-brand/real'],['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8901888040350/real-fruit-power-mixed-fruit-1ktr-tpk']],
      note: ['The official Dabur page names the 9 fruits but gives no amounts. One Instamart listing shows mixed fruit concentrate at 4% instead of 8.2%. Check your pack.', 'आधिकारिक Dabur पेज पर 9 फलों के नाम हैं, मात्रा नहीं। एक Instamart लिस्टिंग में गाढ़ा फल रस 8.2% की जगह 4% है। अपना पैक देखें।'],
      label: 'Water, sugar, concentrated mixed fruit juice (8.2%: apple, orange, guava, apricot, mango, banana, lime, passion fruit, pineapple), acidity regulator (330), stabiliser',
      labelHi: 'पानी, चीनी, गाढ़ा मिक्स्ड फ्रूट जूस (8.2%: सेब, संतरा, अमरूद, खुबानी, आम, केला, नींबू, पैशन फ्रूट, अनानास), अम्लता नियामक (330), स्टेबलाइज़र',
      kcal: 50, sugar: 12.4, added: 9.7,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 86.8, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient. Concentrate is fruit juice with its water boiled off; water is added back here.', 'सबसे बड़ा हिस्सा। गाढ़ा जूस वह रस है जिसका पानी उबालकर निकाला गया; यहां पानी फिर से मिलाया गया है।'] },
        { k: 'sugar', c: '#ffffff', g: 9.7, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Listed second, before the fruit: there is more added sugar than fruit concentrate.', 'फल से पहले लिखी है: गाढ़े फल रस से ज़्यादा चीनी डाली गई है।'] },
        { k: 'pulp', c: '#f08c00', g: 8.2, bulk: 1 / 1.3, n: ['Fruit juice concentrate', 'गाढ़ा फल रस'], w: ['Nine fruits boiled down into a thick syrup. Brings about 2.7 g of natural sugar per 100 ml.', 'नौ फलों का रस उबालकर बना गाढ़ा सिरप। प्रति 100 ml लगभग 2.7 g प्राकृतिक चीनी लाता है।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep.', 'खट्टापन देता है और ड्रिंक को टिकाता है।'] },
        { k: 'stab', c: '#d0bfff', g: .05, est: 1, n: ['Stabiliser', 'स्टेबलाइज़र'], w: ['Keeps the fruit bits evenly mixed so they do not settle.', 'फल के कणों को बराबर मिलाकर रखता है, ताकि वे नीचे न बैठें।'] }
      ]
    },
    pepsi: {
      name: ['Pepsi', 'पेप्सी'], kind: ['Carbonated cola', 'कार्बोनेटेड कोला'], packs: [250, 600, 750], def: 250,
      look: { liquid: '#33190d', liquid2: '#542814', label: '#0b4ea2', labelInk: '#fff', cap: '#0b4ea2', fizz: true },
      src: [['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8902080104024/pepsi-pepsico'],['BigBasket listing','https://www.bigbasket.com/pd/251050/pepsi-soft-drink-2-l-bottle']],
      note: ['Not verified on an official site (PepsiCo India blocks automated access). A BigBasket listing gives sugar as 10.4% and 43 kcal per 100 ml; we show 10.9 g. Check your pack.', 'आधिकारिक साइट पर जांचा नहीं जा सका (PepsiCo India स्वचालित पहुंच रोकता है)। BigBasket लिस्टिंग में चीनी 10.4% और 43 kcal प्रति 100 ml है; हम 10.9 g दिखा रहे हैं। अपना पैक देखें।'],
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, colour (150d), natural flavouring substances',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, रंग (150d), प्राकृतिक फ्लेवरिंग पदार्थ',
      kcal: 43, sugar: 10.9, added: 10.9,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93.1, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.9, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .03, est: 1, n: ['Phosphoric acid (338)', 'फॉस्फोरिक एसिड (338)'], w: ['The sharp bite. Very acidic, hard on teeth.', 'तीखा स्वाद। बहुत एसिडिक, दांतों के लिए नुकसानदेह।'] },
        { k: 'colour', c: '#6b3415', g: .1, est: 1, n: ['Caramel colour (150d)', 'कैरमल रंग (150d)'], w: ['The dark brown colour.', 'गहरा भूरा रंग।'] },
        { k: 'caff', c: '#b5838d', g: .01, est: 1, n: ['Caffeine', 'कैफ़ीन'], w: ['A mild stimulant, the same one in tea and coffee.', 'हल्का उत्तेजक, वही जो चाय और कॉफ़ी में होता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['A sweeter cola flavour mix.', 'थोड़ा ज़्यादा मीठा कोला फ्लेवर।'] }
      ]
    },
    limca: {
      name: ['Limca', 'लिम्का'], kind: ['Cloudy lemon-lime soda', 'धुंधला नींबू-लाइम सोडा'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#eef1d8', liquid2: '#f7f8e8', label: '#5c940d', labelInk: '#fff', cap: '#5c940d', fizz: true },
      src: [['Coca-Cola India, official page','https://www.coca-cola.com/in/en/brands/limca']],
      label: 'Carbonated water, sugar, acidity regulators (330, 331(iii)), stabilisers (414, 471), preservative (211), lemon flavours (natural, nature-identical and artificial flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331(iii)), स्टेबलाइज़र (414, 471), प्रिज़र्वेटिव (211), नींबू फ्लेवर (प्राकृतिक, प्रकृति-समान और कृत्रिम फ्लेवरिंग पदार्थ)',
      kcal: 44, sugar: 10.7, added: 10.7,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.7, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .15, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The lemony sour taste.', 'नींबू जैसा खट्टा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331(iii))', 'सोडियम साइट्रेट (331(iii))'], w: ['Softens the sourness.', 'खट्टेपन को हल्का करता है।'] },
        { k: 'gum', c: '#e6d5b8', g: .05, est: 1, n: ['Gum arabic (414)', 'गोंद अरबी (414)'], w: ['A plant gum that keeps the lemon oils mixed in. It gives the cloudy look.', 'पेड़ का गोंद जो नींबू के तेल को मिलाकर रखता है। इसी से ड्रिंक धुंधला दिखता है।'] },
        { k: 'emul', c: '#d0bfff', g: .01, est: 1, s: 'Mono/diglycerides', n: ['Mono- and diglycerides (471)', 'मोनो- और डाइग्लिसराइड (471)'], w: ['An emulsifier made from fats, so oil and water stay together.', 'वसा से बना इमल्सीफ़ायर, ताकि तेल और पानी अलग न हों।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Lemon and lime flavouring.', 'नींबू और लाइम का फ्लेवर।'] }
      ]
    },
    fanta: {
      name: ['Fanta', 'फैंटा'], kind: ['Orange soda', 'ऑरेंज सोडा'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#ff7a00', liquid2: '#ff9a1f', label: '#1c4fa1', labelInk: '#fff', cap: '#ff7a00', fizz: true },
      src: [['Coca-Cola India, official page','https://www.coca-cola.com/in/en/brands/fanta']],
      label: 'Carbonated water, sugar, acidity regulator (330), stabilisers (414, 445), preservative (211), colour (110), flavours (natural and nature-identical flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330), स्टेबलाइज़र (414, 445), प्रिज़र्वेटिव (211), रंग (110), फ्लेवर (प्राकृतिक और प्रकृति-समान फ्लेवरिंग पदार्थ)',
      kcal: 56, sugar: 13.7, added: 13.7,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 91, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas. No orange juice at all.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है। संतरे का रस बिल्कुल नहीं।'] },
        { k: 'sugar', c: '#ffffff', g: 13.7, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, more than in cola.', 'सादी चीनी, कोला से ज़्यादा।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The tangy taste.', 'खट्टा-मीठा स्वाद।'] },
        { k: 'gum', c: '#e6d5b8', g: .05, est: 1, n: ['Gum arabic (414)', 'गोंद अरबी (414)'], w: ['A plant gum that keeps the orange oils mixed in.', 'पेड़ का गोंद जो संतरे के तेल को मिलाकर रखता है।'] },
        { k: 'rosin', c: '#c9a46b', g: .01, est: 1, s: 'Wood rosin ester', n: ['Glycerol ester of wood rosin (445)', 'वुड रोज़िन का ग्लिसरॉल एस्टर (445)'], w: ['Made from pine tree resin. Stops the flavour oils floating to the top.', 'चीड़ के पेड़ की राल से बनता है। फ्लेवर के तेल को ऊपर तैरने से रोकता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'colour', c: '#ff6d00', g: .008, est: 1, n: ['Sunset yellow (110)', 'सनसेट येलो (110)'], w: ['A synthetic food colour that makes it bright orange. Limited by law.', 'कृत्रिम खाद्य रंग, जिससे ड्रिंक चमकीला नारंगी दिखता है। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Orange flavouring.', 'संतरे का फ्लेवर।'] }
      ]
    },
    dew: {
      name: ['Mountain Dew', 'माउंटेन ड्यू'], kind: ['Citrus soda with caffeine', 'कैफ़ीन वाला सिट्रस सोडा'], packs: [250, 600, 750], def: 250,
      look: { liquid: '#d9e86a', liquid2: '#e8f28e', label: '#0b6b34', labelInk: '#fff', cap: '#0b6b34', fizz: true },
      src: [['Swiggy Instamart listing','https://www.swiggy.com/instamart/p/mountain-dew-soft-drink-can-CNLJYSYDST'],['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8902080364022/mountain-dew-pepsico']],
      note: ['Not verified on an official site (PepsiCo India blocks automated access).', 'आधिकारिक साइट पर जांचा नहीं जा सका (PepsiCo India स्वचालित पहुंच रोकता है)।'],
      label: 'Carbonated water, sugar, acidity regulators (330, 331), natural flavouring substances, preservative (211), caffeine, stabiliser (445), colour (102)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331), प्राकृतिक फ्लेवरिंग पदार्थ, प्रिज़र्वेटिव (211), कैफ़ीन, स्टेबलाइज़र (445), रंग (102)',
      kcal: 49, sugar: 12.3, added: 12.3,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 91.4, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 12.3, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, more than in cola.', 'सादी चीनी, कोला से ज़्यादा।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The sharp citrus taste.', 'तीखा खट्टा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331)', 'सोडियम साइट्रेट (331)'], w: ['Softens the sourness.', 'खट्टेपन को हल्का करता है।'] },
        { k: 'caff', c: '#b5838d', g: .013, n: ['Caffeine', 'कैफ़ीन'], w: ['More caffeine than cola: 13 mg in every 100 ml.', 'कोला से ज़्यादा कैफ़ीन: हर 100 ml में 13 mg।'] },
        { k: 'rosin', c: '#c9a46b', g: .01, est: 1, s: 'Wood rosin ester', n: ['Glycerol ester of wood rosin (445)', 'वुड रोज़िन का ग्लिसरॉल एस्टर (445)'], w: ['From pine resin. Keeps the citrus oils mixed in.', 'चीड़ की राल से बनता है। सिट्रस तेल को मिलाकर रखता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'colour', c: '#ffe100', g: .005, est: 1, n: ['Tartrazine (102)', 'टार्ट्राज़ीन (102)'], w: ['A synthetic yellow colour. Limited by law.', 'कृत्रिम पीला रंग। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Citrus flavouring.', 'सिट्रस फ्लेवर।'] }
      ]
    },
    mirinda: {
      name: ['Mirinda', 'मिरिंडा'], kind: ['Orange soda', 'ऑरेंज सोडा'], packs: [250, 600, 750], def: 250,
      look: { liquid: '#ff8a00', liquid2: '#ffa31f', label: '#e03131', labelInk: '#fff', cap: '#ff8a00', fizz: true },
      src: [['Swiggy Instamart listing','https://www.swiggy.com/instamart/p/mirinda-soft-drink-bottle-BQFNZU8T5R'],['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8902080204021/mirinda-pepsico-inc']],
      note: ['Not verified on an official site (PepsiCo India blocks automated access).', 'आधिकारिक साइट पर जांचा नहीं जा सका (PepsiCo India स्वचालित पहुंच रोकता है)।'],
      label: 'Carbonated water, sugar, acidity regulators (330, 331), stabilisers (1450, 445), preservative (211), permitted synthetic colour (110), flavours',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331), स्टेबलाइज़र (1450, 445), प्रिज़र्वेटिव (211), अनुमत कृत्रिम रंग (110), फ्लेवर',
      kcal: 55, sugar: 13.8, added: 13.8,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 90.9, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas. No orange juice.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है। संतरे का रस नहीं।'] },
        { k: 'sugar', c: '#ffffff', g: 13.8, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, among the highest of the sodas here.', 'सादी चीनी, यहां के सोडा में सबसे ज़्यादा में से एक।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The tangy taste.', 'खट्टा-मीठा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331)', 'सोडियम साइट्रेट (331)'], w: ['Softens the sourness.', 'खट्टेपन को हल्का करता है।'] },
        { k: 'stab', c: '#d0bfff', g: .05, est: 1, s: 'Modified starch', n: ['Modified starch (1450)', 'मॉडिफ़ाइड स्टार्च (1450)'], w: ['A treated starch that keeps the orange oils mixed in.', 'उपचारित स्टार्च जो संतरे के तेल को मिलाकर रखता है।'] },
        { k: 'rosin', c: '#c9a46b', g: .01, est: 1, s: 'Wood rosin ester', n: ['Glycerol ester of wood rosin (445)', 'वुड रोज़िन का ग्लिसरॉल एस्टर (445)'], w: ['From pine resin. Stops the oils floating to the top.', 'चीड़ की राल से। तेल को ऊपर तैरने से रोकता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'colour', c: '#ff6d00', g: .008, est: 1, n: ['Sunset yellow (110)', 'सनसेट येलो (110)'], w: ['A synthetic food colour for the bright orange. Limited by law.', 'चमकीले नारंगी के लिए कृत्रिम रंग। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Orange flavouring.', 'संतरे का फ्लेवर।'] }
      ]
    },
    sevenup: {
      name: ['7Up', '7अप'], kind: ['Lemon-lime soda', 'नींबू-लाइम सोडा'], packs: [250, 600, 750], def: 250,
      look: { liquid: '#e3f3d6', liquid2: '#eef8e6', label: '#2f9e44', labelInk: '#fff', cap: '#2f9e44', fizz: true },
      src: [['Swiggy Instamart listing','https://www.swiggy.com/instamart/p/--KS4N60NXKT']],
      note: ['Not verified on an official site. One Instamart listing also names malic acid (296) among the acidity regulators, which is not shown here.', 'आधिकारिक साइट पर जांचा नहीं जा सका। एक Instamart लिस्टिंग में अम्लता नियामकों में मैलिक एसिड (296) भी है, जो यहां नहीं दिखाया गया।'],
      label: 'Carbonated water, sugar, acidity regulators (330, 331), preservative (211), flavours',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331), प्रिज़र्वेटिव (211), फ्लेवर',
      kcal: 46, sugar: 11.4, added: 11.4,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 92.4, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 11.4, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .15, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['The lemony sour taste.', 'नींबू जैसा खट्टा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331)', 'सोडियम साइट्रेट (331)'], w: ['Softens the sourness.', 'खट्टेपन को हल्का करता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Lemon and lime flavouring.', 'नींबू और लाइम का फ्लेवर।'] }
      ]
    },
    slice: {
      name: ['Slice', 'स्लाइस'], kind: ['Mango drink (not juice)', 'मैंगो ड्रिंक (जूस नहीं)'], packs: [250, 600, 1200], def: 250,
      look: { liquid: '#f39a12', liquid2: '#f9b53a', label: '#1f7a3a', labelInk: '#ffd43b', cap: '#1f7a3a', fizz: false },
      src: [['Flipkart product page (label)','https://www.flipkart.com/slice-mango-drink/p/itm347df24b0e3cb']],
      note: ['Not on an official site (PepsiCo India blocks automated access). The current Flipkart label shows 10.2% mango pulp, 50 kcal and 10.8 g sugar, with stevia added. Older listings, such as BigBasket\'s 1.2 L pack, show 13.6% mango pulp, 64 kcal and 15.5 g sugar. Recipes differ by batch; check your pack.', 'आधिकारिक साइट पर नहीं (PepsiCo India स्वचालित पहुंच रोकता है)। अभी के Flipkart लेबल पर 10.2% आम का गूदा, 50 kcal और 10.8 g चीनी है, साथ में स्टीविया। पुरानी लिस्टिंग (जैसे BigBasket का 1.2 L पैक) में 13.6% गूदा, 64 kcal और 15.5 g चीनी है। बैच के हिसाब से रेसिपी बदलती है; अपना पैक देखें।'],
      label: 'Water, sugar, concentrated mango pulp (5.1%, equal to 10.2% mango pulp), acidity regulator (330), flavour (natural and nature-identical flavouring substances), stabilisers (466, 440), sweetener (960a), preservative (202), colour (110). Contains steviol glycoside.',
      labelHi: 'पानी, चीनी, गाढ़ा आम का गूदा (5.1%, यानी 10.2% आम के गूदे के बराबर), अम्लता नियामक (330), फ्लेवर (प्राकृतिक और प्रकृति-समान फ्लेवरिंग पदार्थ), स्टेबलाइज़र (466, 440), स्वीटनर (960a), प्रिज़र्वेटिव (202), रंग (110)। इसमें स्टीवियोल ग्लाइकोसाइड है।',
      kcal: 50, sugar: 10.8, added: 10,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 84.5, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient, about five sixths of the drink.', 'सबसे बड़ा हिस्सा, ड्रिंक का लगभग पांच-छठा भाग।'] },
        { k: 'sugar', c: '#ffffff', g: 10, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Twice as much added sugar as mango concentrate, by weight.', 'वज़न में गाढ़े आम के गूदे से दोगुनी चीनी।'] },
        { k: 'pulp', c: '#f59f00', g: 5.1, bulk: 1 / 1.3, n: ['Concentrated mango pulp', 'गाढ़ा आम का गूदा'], w: ['Mango pulp with part of its water removed. 5.1 g equals 10.2 g of mango pulp. Brings about 0.8 g of natural sugar per 100 ml.', 'आम का गूदा जिसका कुछ पानी निकाला गया। 5.1 g, 10.2 g आम के गूदे के बराबर है। प्रति 100 ml लगभग 0.8 g प्राकृतिक चीनी लाता है।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep.', 'खट्टापन देता है और ड्रिंक को टिकाता है।'] },
        { k: 'stab', c: '#d0bfff', g: .1, est: 1, s: 'CMC + pectin', n: ['Stabilisers: cellulose gum (466), pectin (440)', 'स्टेबलाइज़र: सेलूलोज़ गम (466), पेक्टिन (440)'], w: ['Make the drink thick and keep the pulp evenly mixed.', 'ड्रिंक को गाढ़ा बनाते हैं और गूदे को बराबर मिलाकर रखते हैं।'] },
        { k: 'pres', c: '#a5d8ff', g: .03, est: 1, n: ['Potassium sorbate (202)', 'पोटैशियम सॉर्बेट (202)'], w: ['A preservative that stops mould and yeast.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव।'] },
        { k: 'sweet', c: '#fcc2d7', g: .01, est: 1, s: 'Stevia (960a)', n: ['Sweetener: steviol glycoside (960a)', 'स्वीटनर: स्टीवियोल ग्लाइकोसाइड (960a)'], w: ['A zero-calorie sweetener from the stevia plant, used to cut some of the sugar.', 'स्टीविया पौधे से बना बिना कैलोरी का स्वीटनर, कुछ चीनी कम करने के लिए।'] },
        { k: 'colour', c: '#ff922b', g: .005, est: 1, n: ['Sunset yellow (110)', 'सनसेट येलो (110)'], w: ['A synthetic colour for the mango yellow. Limited by law.', 'आम जैसे पीले रंग के लिए कृत्रिम रंग। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Mango flavouring.', 'आम का फ्लेवर।'] }
      ]
    },
    appy: {
      name: ['Appy Fizz', 'ऐपी फ़िज़'], kind: ['Fizzy apple drink', 'फ़िज़ी सेब ड्रिंक'], packs: [250, 600], def: 250,
      look: { liquid: '#e9b949', liquid2: '#f3cd6b', label: '#2b2b2b', labelInk: '#ffd43b', cap: '#c92a2a', fizz: true },
      src: [['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8902579002442/appy-fizz-parle'],['Blinkit listing','https://blinkit.com/prn/appy-fizz-soft-drink/prid/281']],
      note: ['Not verified: the official Parle Agro page has no ingredient list or nutrition table. Sugar is worked out from the 51 kcal energy value.', 'जांचा नहीं जा सका: आधिकारिक Parle Agro पेज पर सामग्री सूची या पोषण तालिका नहीं है। चीनी 51 kcal ऊर्जा मान से निकाली गई है।'],
      label: 'Water, sugar, apple juice concentrate (1.9%, equal to 14% apple juice), carbon dioxide, acidity regulators, preservatives, antioxidant',
      labelHi: 'पानी, चीनी, गाढ़ा सेब रस (1.9%, यानी 14% सेब के रस के बराबर), कार्बन डाइऑक्साइड, अम्लता नियामक, प्रिज़र्वेटिव, एंटीऑक्सिडेंट',
      kcal: 51, sugar: 12.6, added: 11.2, sugarEst: 1,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 86, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 11.2, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['About six times more than the apple concentrate.', 'गाढ़े सेब रस से लगभग छह गुना ज़्यादा।'] },
        { k: 'pulp', c: '#e8a33d', g: 1.9, bulk: 1 / 1.3, n: ['Apple juice concentrate', 'गाढ़ा सेब रस'], w: ['Apple juice with its water boiled off. 1.9 g of it equals 14 ml of apple juice.', 'सेब का रस जिसका पानी उबालकर निकाला गया। इसका 1.9 g, 14 ml सेब के रस के बराबर है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz, as in a soda.', 'सोडा जैसा झाग।'] },
        { k: 'acid', c: '#f4d35e', g: .25, est: 1, n: ['Acidity regulators', 'अम्लता नियामक'], w: ['Give the sharp apple-like sourness.', 'सेब जैसा तीखा खट्टापन देते हैं।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Preservatives', 'प्रिज़र्वेटिव'], w: ['Stop mould and yeast.', 'फफूंद और खमीर रोकते हैं।'] },
        { k: 'vitc', c: '#ffd8a8', g: .02, est: 1, n: ['Antioxidant', 'एंटीऑक्सिडेंट'], w: ['Stops the colour and taste going off.', 'रंग और स्वाद खराब होने से रोकता है।'] }
      ]
    },
    sting: {
      name: ['Sting', 'स्टिंग'], kind: ['Energy drink', 'एनर्जी ड्रिंक'], packs: [250], def: 250,
      look: { liquid: '#c4121f', liquid2: '#e03131', label: '#111', labelInk: '#ffd43b', cap: '#c4121f', fizz: true },
      src: [['Sting, official product page (ingredients, caffeine)','https://www.stingenergy.com/products/berry-blast'],['Open Food Facts, India pack (energy, sugar)','https://world.openfoodfacts.org/product/8902080000227']],
      note: ['The official page is PepsiCo\'s global Sting site and says ingredients may vary by market. It gives caffeine as 29 mg per 100 ml; some Indian listings say about 30 mg. Energy and sugar are not on the official page; they are from an Indian pack on Open Food Facts. The label warning is from Indian retail listings.', 'आधिकारिक पेज PepsiCo की ग्लोबल स्टिंग साइट है और कहता है कि सामग्री देश के हिसाब से बदल सकती है। उसमें कैफ़ीन 29 mg प्रति 100 ml है; कुछ भारतीय लिस्टिंग में लगभग 30 mg। ऊर्जा और चीनी आधिकारिक पेज पर नहीं हैं; ये Open Food Facts के भारतीय पैक से हैं। लेबल की चेतावनी भारतीय रिटेल लिस्टिंग से है।'],
      label: 'Carbonated water, sugar, acidity regulators (330, 331), flavour (natural and nature-identical flavouring substances), sequestrants (452(i), 385), caffeine (29 mg/100 ml), preservatives (211, 202), sweeteners (955, 950), taurine, colour (129), inositol, vitamins premix',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331), फ्लेवर (प्राकृतिक और प्रकृति-समान फ्लेवरिंग पदार्थ), सीक्वेस्ट्रेंट (452(i), 385), कैफ़ीन (29 mg/100 ml), प्रिज़र्वेटिव (211, 202), स्वीटनर (955, 950), टॉरिन, रंग (129), इनोसिटॉल, विटामिन प्रीमिक्स',
      kcal: 28, sugar: 6.8, added: 6.8, salt: .13, noKids: 1,
      warn: ['The label says: not for children, pregnant or breastfeeding women, or people sensitive to caffeine. Not more than 500 ml a day.', 'लेबल पर लिखा है: बच्चों, गर्भवती या स्तनपान कराने वाली महिलाओं और कैफ़ीन से संवेदनशील लोगों के लिए नहीं। दिन में 500 ml से ज़्यादा नहीं।'],
      ing: [
        { k: 'water', c: '#bfe3f5', g: 92.2, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 6.8, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Less sugar than a cola, with sweeteners making up the rest of the sweetness.', 'कोला से कम चीनी; बाकी मिठास स्वीटनर से।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz.', 'झाग।'] },
        { k: 'acid', c: '#f4d35e', g: .25, est: 1, n: ['Acidity regulators (330, 331)', 'अम्लता नियामक (330, 331)'], w: ['Citric acid and sodium citrate: the sour, sharp taste.', 'साइट्रिक एसिड और सोडियम साइट्रेट: खट्टा, तीखा स्वाद।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sequestrants (452(i), 385)', 'सीक्वेस्ट्रेंट (452(i), 385)'], w: ['Bind traces of metal so the colour and taste stay stable.', 'धातु के कणों को बांधते हैं ताकि रंग और स्वाद न बदले।'] },
        { k: 'caff', c: '#b5838d', g: .029, n: ['Caffeine', 'कैफ़ीन'], w: ['29 mg in every 100 ml: a 250 ml bottle has nearly two cups of chai worth.', 'हर 100 ml में 29 mg: 250 ml की बोतल में लगभग दो कप चाय जितनी।'] },
        { k: 'taur', c: '#b2f2bb', g: .1, est: 1, n: ['Taurine', 'टॉरिन'], w: ['An amino acid added to energy drinks. The body makes its own.', 'एनर्जी ड्रिंक में मिलाया जाने वाला अमीनो एसिड। शरीर इसे खुद भी बनाता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .015, est: 1, n: ['Preservatives (211, 202)', 'प्रिज़र्वेटिव (211, 202)'], w: ['Sodium benzoate and potassium sorbate: stop mould and yeast.', 'सोडियम बेंज़ोएट और पोटैशियम सॉर्बेट: फफूंद और खमीर रोकते हैं।'] },
        { k: 'sweet', c: '#fcc2d7', g: .015, est: 1, s: 'Sucralose + Ace-K', n: ['Sweeteners: sucralose (955), acesulfame K (950)', 'स्वीटनर: सुक्रालोज़ (955), एसेसल्फ़ेम K (950)'], w: ['Zero-calorie sweeteners, hundreds of times sweeter than sugar.', 'बिना कैलोरी के स्वीटनर, चीनी से सैकड़ों गुना मीठे।'] },
        { k: 'inos', c: '#e9ecef', g: .01, est: 1, n: ['Inositol', 'इनोसिटॉल'], w: ['A sugar-alcohol-like nutrient, added in small amounts.', 'एक पोषक तत्व, थोड़ी मात्रा में मिलाया जाता है।'] },
        { k: 'vitc', c: '#ffd8a8', g: .003, est: 1, n: ['Vitamin premix', 'विटामिन प्रीमिक्स'], w: ['Vitamins B6 and B12 in small amounts.', 'थोड़ी मात्रा में विटामिन B6 और B12।'] },
        { k: 'colour', c: '#e03131', g: .005, est: 1, n: ['Allura red (129)', 'अल्लूरा रेड (129)'], w: ['A synthetic red food colour. Limited by law.', 'कृत्रिम लाल खाद्य रंग। कानून से सीमित।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Berry-like flavouring.', 'बेरी जैसा फ्लेवर।'] }
      ]
    },
    jam: {
      name: ['Kissan Mixed Fruit Jam', 'किसान मिक्स्ड फ्रूट जैम'], short: 'Kissan Jam', kind: ['Fruit jam', 'फल जैम'], unit: 'g', shape: 'jar', net: '500 g', tbsp: 20, packs: [10, 20, 40], def: 20,
      look: { liquid: '#a51d2d', liquid2: '#c92a2a', label: '#e03131', labelInk: '#fff', cap: '#e03131' },
      src: [['Open Food Facts, India pack','https://world.openfoodfacts.org/product/8901030831690/kissan-mixed-fruit-jam'],['Carrefour UAE listing (ingredients)','https://carrefouruae.com/mafuae/en/indian-food/mix-fruit-500g-kissan/p/1420907']],
      note: ['Not verified on an official site (kissan.in blocks automated access). A Zepto listing shows the same 285 kcal and 68.1 g sugar per 100 g.', 'आधिकारिक साइट पर जांचा नहीं जा सका (kissan.in स्वचालित पहुंच रोकता है)। Zepto लिस्टिंग में भी प्रति 100 g 285 kcal और 68.1 g चीनी है।'],
      label: 'Sugar, mixed fruit pulp (46%: papaya, pear, banana, mango pulps; apple, pineapple, orange, grape juices), acidity regulator (330), thickener (440), preservative (202)',
      labelHi: 'चीनी, मिक्स्ड फल का गूदा (46%: पपीता, नाशपाती, केला, आम का गूदा; सेब, अनानास, संतरा, अंगूर का रस), अम्लता नियामक (330), गाढ़ा करने वाला (440), प्रिज़र्वेटिव (202)',
      kcal: 285, sugar: 68.1, added: 63, salt: .13,
      ing: [
        { k: 'sugar', c: '#ffffff', g: 63, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['The first ingredient: more sugar than fruit. About 63 g in every 100 g of jam.', 'पहली सामग्री: फल से ज़्यादा चीनी। हर 100 g जैम में लगभग 63 g।'] },
        { k: 'pulp', c: '#c2255c', g: 35.9, bulk: 1 / 1.05, n: ['Mixed fruit pulp', 'मिक्स्ड फल का गूदा'], w: ['46 g of fruit goes into each 100 g; cooking boils off part of its water. Mostly papaya, pear and banana.', 'हर 100 g में 46 g फल डाला जाता है; पकाने में उसका कुछ पानी उड़ जाता है। ज़्यादातर पपीता, नाशपाती और केला।'] },
        { k: 'acid', c: '#f4d35e', g: .5, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Sharpens the taste and helps the jam set.', 'स्वाद तेज़ करता है और जैम को जमने में मदद करता है।'] },
        { k: 'stab', c: '#d0bfff', g: .5, est: 1, n: ['Pectin (440)', 'पेक्टिन (440)'], w: ['A fibre from fruit peels that makes the jam set like a gel.', 'फलों के छिलके से मिलने वाला फाइबर, जिससे जैम जेल की तरह जमता है।'] },
        { k: 'pres', c: '#a5d8ff', g: .05, est: 1, n: ['Potassium sorbate (202)', 'पोटैशियम सॉर्बेट (202)'], w: ['A preservative that stops mould once the jar is open.', 'प्रिज़र्वेटिव जो जार खुलने के बाद फफूंद रोकता है।'] }
      ]
    },
    mapro: {
      name: ['Mapro Pineapple Jam', 'मैप्रो अनानास जैम'], short: 'Mapro Jam', kind: ['Fruit jam', 'फल जैम'], unit: 'g', shape: 'jar', net: '450 g', tbsp: 20, packs: [10, 20, 40], def: 20,
      look: { liquid: '#f2b705', liquid2: '#f8c93a', label: '#2b8a3e', labelInk: '#fff', cap: '#f08c00' },
      src: [['Mapro, official product page (ingredients)','https://www.mapro.com/products/pineapple-jam'],['Retail listing (energy, sugar)','https://www.desertcart.nz/products/145270030']],
      note: ['The official Mapro page lists only sugar, pineapple pulp (45%), water, 330 and 440. A retail listing also shows colour 102 and flavours; we follow the official list. Energy and sugar are not on the official page and come from that retail listing.', 'आधिकारिक Mapro पेज पर सिर्फ़ चीनी, अनानास का गूदा (45%), पानी, 330 और 440 हैं। एक रिटेल लिस्टिंग में रंग 102 और फ्लेवर भी हैं; हमने आधिकारिक सूची ली है। ऊर्जा और चीनी आधिकारिक पेज पर नहीं हैं, ये उसी रिटेल लिस्टिंग से हैं।'],
      label: 'Sugar, pineapple pulp (45%), water, acidity regulator (INS 330), thickener (INS 440)',
      labelHi: 'चीनी, अनानास का गूदा (45%), पानी, अम्लता नियामक (INS 330), गाढ़ा करने वाला (INS 440)',
      kcal: 269, sugar: 68, added: 64, salt: .06, sugarEst: 1,
      ing: [
        { k: 'sugar', c: '#ffffff', g: 64, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['The first ingredient. About two thirds of the jar is sugar.', 'पहली सामग्री। जार का लगभग दो-तिहाई हिस्सा चीनी है।'] },
        { k: 'pulp', c: '#fab005', g: 35, bulk: 1 / 1.05, n: ['Pineapple pulp', 'अनानास का गूदा'], w: ['45 g of pineapple pulp goes into each 100 g, cooked down with the sugar and some water.', 'हर 100 g में 45 g अनानास का गूदा डाला जाता है, जिसे चीनी और थोड़े पानी के साथ पकाया जाता है।'] },
        { k: 'acid', c: '#f4d35e', g: .5, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Sharpens the taste and helps the jam set.', 'स्वाद तेज़ करता है और जैम को जमने में मदद करता है।'] },
        { k: 'stab', c: '#d0bfff', g: .5, est: 1, n: ['Pectin (440)', 'पेक्टिन (440)'], w: ['A fruit fibre that makes the jam set.', 'फल का फाइबर, जिससे जैम जमता है।'] }
      ]
    },
    ketchup: {
      name: ['Kissan Tomato Ketchup', 'किसान टोमैटो केचप'], short: 'Kissan Ketchup', kind: ['Tomato ketchup', 'टमाटर केचप'], unit: 'g', shape: 'sauce', net: '950 g', tbsp: 15, packs: [15, 30, 60], def: 30,
      look: { liquid: '#b3160f', liquid2: '#d0241a', label: '#2f9e44', labelInk: '#fff', cap: '#e03131' },
      src: [['Swiggy Instamart listing (ingredients)','https://www.swiggy.com/instamart/p/kissan-fresh-tomato-ketchup-doy-2GNIPJS7D8'],['Open Food Facts, 950 g pack (nutrition)','https://world.openfoodfacts.org/product/8901030699085/tomato-ketchup-kissan']],
      note: ['Not verified on an official site (kissan.in blocks automated access). Another Open Food Facts entry for a 1 kg pack shows 9.6 g salt per 100 g, which looks like a data-entry error; we use 2.4 g.', 'आधिकारिक साइट पर जांचा नहीं जा सका (kissan.in स्वचालित पहुंच रोकता है)। 1 kg पैक की एक और Open Food Facts एंट्री में प्रति 100 g 9.6 g नमक है, जो गलती लगती है; हमने 2.4 g लिया है।'],
      label: 'Water, tomato paste (28%), sugar, salt, acidity regulator (260), stabilisers (1422, 415), preservative (211)',
      labelHi: 'पानी, टमाटर पेस्ट (28%), चीनी, नमक, अम्लता नियामक (260), स्टेबलाइज़र (1422, 415), प्रिज़र्वेटिव (211)',
      kcal: 133, sugar: 29.3, added: 25.8, salt: 2.4,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 42.9, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient. Tomato paste is tomatoes with most of the water cooked out; water goes back in.', 'सबसे बड़ा हिस्सा। टमाटर पेस्ट से ज़्यादातर पानी पकाकर निकाला जाता है; फिर पानी मिलाया जाता है।'] },
        { k: 'pulp', c: '#c92a2a', g: 28, bulk: 1 / 1.1, n: ['Tomato paste', 'टमाटर पेस्ट'], w: ['Cooked-down tomatoes. Brings about 3.5 g of natural sugar per 100 g.', 'गाढ़े पकाए टमाटर। प्रति 100 g लगभग 3.5 g प्राकृतिक चीनी लाता है।'] },
        { k: 'sugar', c: '#ffffff', g: 25.8, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['A quarter of the bottle. One tablespoon of ketchup has about a teaspoon of sugar.', 'बोतल का एक-चौथाई। एक बड़े चम्मच केचप में लगभग एक छोटा चम्मच चीनी।'] },
        { k: 'salt', c: '#f1f3f5', g: 2.4, bulk: 1 / 1.2, n: ['Salt', 'नमक'], w: ['2.4 g in every 100 g, about half a teaspoon.', 'हर 100 g में 2.4 g, लगभग आधा छोटा चम्मच।'] },
        { k: 'stab', c: '#d0bfff', g: .7, est: 1, s: 'Starch + xanthan', n: ['Stabilisers: modified starch (1422), xanthan gum (415)', 'स्टेबलाइज़र: मॉडिफ़ाइड स्टार्च (1422), ज़ैंथन गम (415)'], w: ['Make it thick so it pours slowly and does not separate.', 'इसे गाढ़ा बनाते हैं ताकि धीरे गिरे और अलग न हो।'] },
        { k: 'acid', c: '#f4d35e', g: .5, est: 1, n: ['Acetic acid (260)', 'एसिटिक एसिड (260)'], w: ['Vinegar acid: the sharp tang.', 'सिरके का एसिड: तीखा खट्टापन।'] },
        { k: 'pres', c: '#a5d8ff', g: .05, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould once the bottle is open.', 'प्रिज़र्वेटिव जो बोतल खुलने के बाद फफूंद रोकता है।'] }
      ]
    },
    maggi: {
      name: ['Maggi Hot & Sweet Sauce', 'मैगी हॉट एंड स्वीट सॉस'], short: 'Maggi Hot & Sweet', kind: ['Tomato chilli sauce', 'टमाटर चिली सॉस'], unit: 'g', shape: 'sauce', net: '500 g', tbsp: 15, packs: [15, 30, 60], def: 30,
      look: { liquid: '#a4161a', liquid2: '#c5221f', label: '#ffd43b', labelInk: '#c92a2a', cap: '#c92a2a' },
      src: [['Maggi India, official product page (nutrition)','https://www.maggi.in/en/product/maggi-hot-sweet-tomato-chilli-sauce/'],['Tesco UK listing of the India-made pack (ingredients)','https://www.tesco.com/groceries/en-GB/products/282224131']],
      note: ['The official page shows 154 kcal, 37.4 g sugar and 1,021 mg sodium per 100 g. The UK listing of the India-made pack shows 167 kcal, 36.5 g sugar and 2.15 g salt; we use the official figures. The official page has no ingredient list, so the ingredients are from the UK listing.', 'आधिकारिक पेज पर प्रति 100 g 154 kcal, 37.4 g चीनी और 1,021 mg सोडियम है। भारत में बने पैक की UK लिस्टिंग में 167 kcal, 36.5 g चीनी और 2.15 g नमक है; हमने आधिकारिक आंकड़े लिए हैं। आधिकारिक पेज पर सामग्री सूची नहीं है, इसलिए सामग्री UK लिस्टिंग से है।'],
      label: 'Water, sugar, tomato paste (12%), red chilli puree (6.5%), salt, acidity regulator (260), thickeners (1422, 415, 401), spices and condiments, preservative (211)',
      labelHi: 'पानी, चीनी, टमाटर पेस्ट (12%), लाल मिर्च प्यूरी (6.5%), नमक, अम्लता नियामक (260), गाढ़ा करने वाले (1422, 415, 401), मसाले, प्रिज़र्वेटिव (211)',
      kcal: 154, sugar: 37.4, added: 35.4, salt: 2.55,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 39.4, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient.', 'सबसे बड़ा हिस्सा।'] },
        { k: 'sugar', c: '#ffffff', g: 35.4, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['The second ingredient, almost three times the tomato. This is why it tastes "sweet".', 'दूसरी सामग्री, टमाटर से लगभग तीन गुना। इसी से "स्वीट" स्वाद आता है।'] },
        { k: 'pulp', c: '#c92a2a', g: 12, bulk: 1 / 1.1, n: ['Tomato paste', 'टमाटर पेस्ट'], w: ['Cooked-down tomatoes.', 'गाढ़े पकाए टमाटर।'] },
        { k: 'pulp', c: '#e8590c', g: 6.5, bulk: 1 / 1.05, n: ['Red chilli puree', 'लाल मिर्च प्यूरी'], w: ['Ground red chillies: the "hot".', 'पिसी लाल मिर्च: "हॉट" स्वाद।'] },
        { k: 'salt', c: '#f1f3f5', g: 2.55, bulk: 1 / 1.2, n: ['Salt', 'नमक'], w: ['About 2.6 g in every 100 g (1,021 mg of sodium).', 'हर 100 g में लगभग 2.6 g (1,021 mg सोडियम)।'] },
        { k: 'stab', c: '#d0bfff', g: 1.9, est: 1, s: 'Thickeners', n: ['Thickeners: modified starch, xanthan gum, sodium alginate', 'गाढ़ा करने वाले: मॉडिफ़ाइड स्टार्च, ज़ैंथन गम, सोडियम एल्जिनेट'], w: ['Make it thick and glossy.', 'इसे गाढ़ा और चमकदार बनाते हैं।'] },
        { k: 'acid', c: '#f4d35e', g: .6, est: 1, n: ['Acetic acid (260)', 'एसिटिक एसिड (260)'], w: ['Vinegar acid: the tang.', 'सिरके का एसिड: खट्टापन।'] },
        { k: 'flav', c: '#e5989b', g: .6, est: 1, s: 'Spices', n: ['Spices: chilli, garlic, ginger', 'मसाले: मिर्च, लहसुन, अदरक'], w: ['Dried spice powders for flavour.', 'स्वाद के लिए सूखे मसाले।'] },
        { k: 'pres', c: '#a5d8ff', g: .05, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative.', 'प्रिज़र्वेटिव।'] }
      ]
    },
    /* whole foods: one natural ingredient, so the clear bowl shows what the food itself is made of */
    makhana: {
      name: ['Makhana', 'मखाना'], kind: ['Popped fox nuts, plain', 'सादा मखाना (फॉक्स नट)'], unit: 'g', shape: 'bowl', whole: 'makhana', meas: [30, 'bowl', 'कटोरी'], packs: [15, 30, 45], def: 30,
      look: { liquid: '#f3ead9', liquid2: '#e6d8bf', label: '#2f7d4f', labelInk: '#fff', cap: '#8a5a2b' },
      src: [['NIFTEM / Ministry of Food Processing, makhana handbook (minerals)','https://niftem.ac.in/newsite/pmfme/wp-content/uploads/2022/08/makhanawriteup.pdf'],['Table quoting the same handbook (energy, protein, fat, carbohydrate)','https://healthyhold.com/articles/what-is-makhana-called-in-english-benefits-nutrition-and-why-it-became-a-modern-snack-trend']],
      note: ['Published values for popped makhana differ: protein 8.7 to 9.7 g, fat 0.1 to 0.5 g and carbohydrate 77 to 85 g per 100 g. Fibre is included in the carbohydrate because we found no reliable figure for it. Water is worked out as what remains.', 'फूले मखाने के प्रकाशित आंकड़े अलग-अलग हैं: प्रति 100 g प्रोटीन 8.7 से 9.7 g, वसा 0.1 से 0.5 g और कार्बोहाइड्रेट 77 से 85 g। फाइबर कार्बोहाइड्रेट में शामिल है क्योंकि उसका भरोसेमंद आंकड़ा नहीं मिला। पानी बाकी बचे हिस्से से निकाला गया है।'],
      label: 'One ingredient: popped makhana (fox nut, the seed of a water lily). No salt, oil, sugar or additives.',
      labelHi: 'एक ही सामग्री: फूला मखाना (कमल जैसे पानी के पौधे का बीज)। नमक, तेल, चीनी या कोई एडिटिव नहीं।',
      kcal: 358, sugar: 0, added: 0, fat: .5, protein: 8.7,
      kids: ['Soften it in milk or kheer, or crush it. Whole pieces can choke a small child', 'दूध या खीर में नरम करके या पीसकर दें। साबुत टुकड़े छोटे बच्चे के गले में अटक सकते हैं'],
      ing: [
        { k: 'starch', c: '#f1e3c4', g: 79.8, bulk: 1, n: ['Carbohydrate (mostly starch)', 'कार्बोहाइड्रेट (ज़्यादातर स्टार्च)'], w: ['The main part, and where most of the energy comes from. Includes the fibre.', 'सबसे बड़ा हिस्सा, ज़्यादातर ऊर्जा इसी से। इसमें फाइबर भी शामिल है।'] },
        { k: 'water', c: '#bfe3f5', g: 10.5, est: 1, bulk: 1, n: ['Water', 'पानी'], w: ['Natural moisture left after popping. Roasting dries it further and makes it crisp.', 'फूलने के बाद बची प्राकृतिक नमी। भूनने से यह और घटती है और मखाना कुरकुरा होता है।'] },
        { k: 'protein', c: '#e8a87c', g: 8.7, bulk: 1, n: ['Protein', 'प्रोटीन'], w: ['Some plant protein, but a 30 g bowl gives under 3 g. Pair it with chana, curd or milk.', 'थोड़ा वनस्पति प्रोटीन, पर 30 g की कटोरी में 3 g से कम। साथ में चना, दही या दूध लें।'] },
        { k: 'fat', c: '#ffd43b', g: .5, n: ['Natural fat', 'प्राकृतिक वसा'], w: ['Almost none. Any ghee or oil you roast it in is extra.', 'लगभग नहीं के बराबर। भूनने में डाला घी या तेल अलग से जुड़ता है।'] },
        { k: 'mineral', c: '#b197fc', g: .5, est: 1, n: ['Minerals', 'खनिज'], w: ['Small amounts of potassium, phosphorus, calcium and iron.', 'थोड़ी मात्रा में पोटैशियम, फॉस्फोरस, कैल्शियम और आयरन।'] }
      ]
    },
    popcorn: {
      name: ['Popcorn', 'पॉपकॉर्न'], kind: ['Natural, popped from corn', 'मक्के के दानों से बना, प्राकृतिक'], unit: 'g', shape: 'bowl', whole: 'popcorn', meas: [8, 'cup', 'कप'], packs: [8, 24, 40], def: 24,
      look: { liquid: '#fbeec2', liquid2: '#f3dc94', label: '#e8a200', labelInk: '#3b2a00', cap: '#c92a2a' },
      src: [['USDA FoodData Central, air-popped popcorn','https://fdc.nal.usda.gov/fdc-app.html#/food-details/167959/nutrients']],
      note: ['These figures are for plain corn kernels popped in hot air, with no oil, butter or salt. Microwave, cinema and packet popcorn is a different food, with much more fat and salt.', 'ये आंकड़े बिना तेल, मक्खन या नमक के, गर्म हवा में फूले सादे मक्के के हैं। माइक्रोवेव, सिनेमा और पैकेट वाला पॉपकॉर्न अलग है, उसमें वसा और नमक बहुत ज़्यादा होता है।'],
      label: 'One ingredient: whole corn kernels (popping corn), popped with heat. No salt, oil, butter or additives.',
      labelHi: 'एक ही सामग्री: साबुत मक्के के दाने, गर्मी से फूले हुए। नमक, तेल, मक्खन या कोई एडिटिव नहीं।',
      kcal: 387, sugar: .9, added: 0, fat: 4.5, protein: 12.9,
      kids: ['Not safe for children under 4: popcorn and hard kernels can choke them', '4 साल से छोटे बच्चों के लिए सुरक्षित नहीं: पॉपकॉर्न और सख्त दाने गले में अटक सकते हैं'], noTiny: 1,
      ing: [
        { k: 'starch', c: '#fbe7a8', g: 62.4, bulk: 1, n: ['Starch', 'स्टार्च'], w: ['The white fluffy part. Steam inside the kernel puffs it up.', 'सफ़ेद फूला हिस्सा। दाने के अंदर की भाप इसे फुला देती है।'] },
        { k: 'fibre', c: '#c98a3a', g: 14.5, bulk: 1, n: ['Fibre', 'फाइबर'], w: ['Popcorn is a whole grain. Much of the fibre is in the thin skin that sticks in your teeth.', 'पॉपकॉर्न साबुत अनाज है। काफ़ी फाइबर उस पतले छिलके में है जो दांतों में फंसता है।'] },
        { k: 'protein', c: '#e8a87c', g: 12.9, bulk: 1, n: ['Protein', 'प्रोटीन'], w: ['Natural corn protein: about 3 g in 3 cups.', 'मक्के का प्राकृतिक प्रोटीन: 3 कप में लगभग 3 g।'] },
        { k: 'fat', c: '#ffd43b', g: 4.5, bulk: 1, n: ['Natural corn fat', 'मक्के की प्राकृतिक वसा'], w: ['From the germ of the kernel. Butter or oil is extra.', 'दाने के अंकुर से। मक्खन या तेल अलग से जुड़ता है।'] },
        { k: 'water', c: '#bfe3f5', g: 3.3, est: 1, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the kernel\'s water turned to steam and made it pop.', 'दाने का ज़्यादातर पानी भाप बना और उसी से दाना फूटा।'] },
        { k: 'mineral', c: '#b197fc', g: 1.4, est: 1, n: ['Minerals', 'खनिज'], w: ['Magnesium, phosphorus, potassium and a little iron.', 'मैग्नीशियम, फॉस्फोरस, पोटैशियम और थोड़ा आयरन।'] },
        { k: 'nsug', c: '#ffffff', g: .9, n: ['Natural sugar', 'प्राकृतिक चीनी'], w: ['The corn\'s own sugar. Nothing is added.', 'मक्के की अपनी मिठास। ऊपर से कुछ नहीं मिलाया।'] }
      ]
    }
  };
  var CATS = [
    { k: 'drinks', n: ['Drinks', 'पेय'], e: '🥤', groups: [
      { n: ['Cold drinks', 'कोल्ड ड्रिंक'], items: ['coke', 'pepsi', 'thums', 'sprite', 'sevenup', 'limca', 'dew', 'fanta', 'mirinda', 'appy'] },
      { n: ['Fruit drinks', 'फ्रूट ड्रिंक'], items: ['frooti', 'maaza', 'slice', 'real'] },
      { n: ['Energy drinks', 'एनर्जी ड्रिंक'], items: ['sting'] }] },
    { k: 'eats', n: ['Eatables', 'खाने की चीज़ें'], e: '🍯', groups: [
      { n: ['Jams', 'जैम'], items: ['jam', 'mapro'] },
      { n: ['Sauces', 'सॉस'], items: ['ketchup', 'maggi'] }] },
    { k: 'natural', n: ['Natural Products', 'प्राकृतिक उत्पाद'], e: '🌿', groups: [
      { n: ['Natural snacks', 'प्राकृतिक स्नैक्स'], items: ['makhana', 'popcorn'] }] }
  ];
  var ORDER = [];
  CATS.forEach(function (c) { c.groups.forEach(function (g) { ORDER = ORDER.concat(g.items); }); });
  function catOf(k) { return CATS.filter(function (c) { return c.groups.some(function (g) { return g.items.indexOf(k) >= 0; }); })[0]; }
  var st = { p: 'coke', ml: {}, sep: 1 };
  /* a usual Indian day. sug: free sugar in grams (WHO counts sugar added to food and drinks, not the starch in rice
     and roti or the natural sugar in milk and vegetables). Tea and milk take their sugar from the teaspoons chosen */
  var DAY = [
    { k: 'rice', e: '🍚', n: ['Rice', 'चावल'], u: ['bowl', 'कटोरी'], def: 1, max: 4, sug: 0, kcal: 200 },
    { k: 'roti', e: '🫓', n: ['Chapati', 'चपाती'], u: ['piece', 'नग'], def: 3, max: 8, sug: 0, kcal: 100 },
    { k: 'dal', e: '🥣', n: ['Dal', 'दाल'], u: ['katori', 'कटोरी'], def: 1, max: 3, sug: 0, kcal: 150 },
    { k: 'sabji', e: '🥗', n: ['Sabji', 'सब्ज़ी'], u: ['katori', 'कटोरी'], def: 1, max: 3, sug: 0, kcal: 120 },
    { k: 'tea', e: '☕', n: ['Tea with sugar', 'चीनी वाली चाय'], u: ['cup', 'कप'], def: 1, max: 6, tsp: 2, kcal: 50, caff: 40 },
    { k: 'milk', e: '🥛', n: ['Milk with sugar', 'चीनी वाला दूध'], u: ['cup', 'कप'], def: 1, max: 3, tsp: 2, kcal: 150 },
    { k: 'bisc', e: '🍪', n: ['Biscuits', 'बिस्किट'], u: ['piece', 'नग'], def: 0, max: 10, sug: 2, kcal: 40 },
    { k: 'mithai', e: '🍬', n: ['Mithai', 'मिठाई'], u: ['piece', 'नग'], def: 0, max: 4, sug: 15, kcal: 150 }
  ];
  var day = {};
  try { day = JSON.parse(localStorage.getItem('vw-day')) || {}; } catch (e) { day = {}; }
  DAY.forEach(function (d) { if (day[d.k] == null) day[d.k] = d.def; if (d.tsp != null && day[d.k + 'T'] == null) day[d.k + 'T'] = d.tsp; });
  function saveDay() { try { localStorage.setItem('vw-day', JSON.stringify(day)); } catch (e) { } }
  try { var sv = JSON.parse(localStorage.getItem('vw-inside')); if (sv && P[sv.p]) st.p = sv.p; } catch (e) { }
  ORDER.forEach(function (k) { st.ml[k] = P[k].def; });
  function save() { try { localStorage.setItem('vw-inside', JSON.stringify({ p: st.p })); } catch (e) { } }

  /* ---- bottle drawing (viewBox 0 0 140 320) ---- */
  var BOT = 'M58 24 H82 V44 C82 54 86 60 96 68 C112 80 118 92 118 110 V280 C118 296 108 304 92 304 H48 C32 304 22 296 22 280 V110 C22 92 28 80 44 68 C54 60 58 54 58 44 Z';
  var BOT_Y = 302; /* the drink fills from the shape's top down to the base */
  var SH = {
    bottle: { d: BOT, top: 70, wall: 114, cap: [56, 6, 28, 18] },
    jar: { d: 'M28 92 H112 V104 C119 108 124 116 124 128 V284 C124 297 114 304 100 304 H40 C26 304 16 297 16 284 V128 C16 116 21 108 28 104 Z', top: 110, wall: 120, cap: [22, 66, 96, 28] },
    sauce: { d: 'M60 34 H80 V52 C80 62 90 70 98 84 C108 100 114 118 114 140 V284 C114 297 104 304 90 304 H50 C36 304 26 297 26 284 V140 C26 118 32 100 42 84 C50 70 60 62 60 52 Z', top: 84, wall: 110, cap: [57, 8, 26, 26] },
    /* the bowl is wide and low, so it has its own view (vy, vh); heap: how high the snack is piled above the rim */
    bowl: { d: 'M6 200 C8 262 36 300 52 302 H88 C104 300 132 262 134 200 Z', clip: 'M0 130 H140 V200 H0 Z', top: 207, heap: 160, vy: 125, vh: 190, thin: 4.5 }
  };
  /* the bowl's right wall as [y, x] points, and the share of its volume below each height, so layers keep a true share */
  (function (b) {
    var t, i, v = 0; b.pts = [];
    for (i = 0; i <= 200; i++) { t = i / 200; var u = 1 - t; b.pts.push([302 * u * u * u + 900 * u * u * t + 786 * u * t * t + 200 * t * t * t, 88 * u * u * u + 312 * u * u * t + 396 * u * t * t + 134 * t * t * t, 0]); }
    b.pts = b.pts.filter(function (q) { return q[0] >= b.top; });
    b.pts.forEach(function (q, n) { if (n) { var o = b.pts[n - 1], w = (q[1] + o[1]) / 2 - 70; v += w * w * (o[0] - q[0]); } q[2] = v; });
    b.pts.forEach(function (q) { q[2] /= v; });
  })(SH.bowl);
  function wallAt(S, y) { if (!S.pts) return S.wall; return S.pts.reduce(function (a, q) { return Math.abs(q[0] - y) < Math.abs(a[0] - y) ? q : a; })[1]; }
  /* height at which the pack is filled to share f (0 = base, 1 = full) */
  function levelY(S, f) {
    if (S.pts && f > 0 && f < 1) for (var i = 1; i < S.pts.length; i++) if (S.pts[i][2] >= f) { var a = S.pts[i - 1], b = S.pts[i]; return a[0] + (b[0] - a[0]) * (f - a[2]) / (b[2] - a[2]); }
    return BOT_Y - f * (BOT_Y - S.top);
  }
  function shp(p) { return SH[p.shape || 'bottle']; }
  function unit(p) { return p.unit || 'ml'; }
  function isFood(p) { return p.unit === 'g'; }
  function sname(p) { return p.short || p.name[0]; }
  /* size in everyday measures: tablespoons of jam or sauce, bowls or cups of a snack */
  function measure(p, m) {
    if (p.tbsp) { var t = r1(m / p.tbsp); return bi(t + ' tbsp', t + ' बड़ा चम्मच'); }
    if (p.meas) { var c = r1(m / p.meas[0]); return bi(c + ' ' + p.meas[1] + (c > 1 ? 's' : ''), c + ' ' + p.meas[2]); }
    return '';
  }
  /* a bowl full of popped makhana or popcorn */
  function pieces(p) {
    var s = '', S = shp(p), pop = p.whole === 'popcorn', row = 0;
    for (var y = BOT_Y - 4; y > S.heap; y -= 11, row++) for (var i = 0; i < 9; i++) {
      var n = row * 9 + i, x = 8 + i * 16 + (row % 2) * 8 + (n * 7) % 5 - 2, r = 8 + (n * 5) % 3;
      if (y < 212 && Math.pow((x - 70) / 56, 2) + Math.pow((y - 208) / 46, 2) > 1) continue; /* rounded heap above the rim */
      s += '<g transform="translate(' + x + ' ' + (y + (n * 3) % 5 - 2) + ') rotate(' + (n * 47) % 360 + ') scale(' + r1(r) / 10 + ')">' + (pop
        ? '<path d="M-3-9C2-13 8-9 7-4 13-3 13 5 7 6 6 12-2 12-4 8-11 10-13 2-9-1-12-7-7-12-3-9z" fill="' + (n % 3 ? '#fffaf0' : '#fff1c9') + '" stroke="#dcbf7a"/><path d="M-3-2C0-5 4-3 3 1M-6 3C-4 6 0 6 1 4" stroke="#e5c983" fill="none"/><circle cx="1" cy="1" r="2" fill="#e0a02c"/>'
        : '<path d="M-10 0C-11-7-4-11 2-10 9-9 12-3 10 3 8 10 0 12-5 9-8 7-10 4-10 0z" fill="' + (n % 3 ? '#fdf9f0' : '#f6eddc') + '" stroke="#cdb893"/><path d="M-5-5l2 1M3-6l2 2M-4 4l2 1M4 3l-1 2" stroke="#a9794a" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="-1" r="1.6" fill="#7a4a25"/>') + '</g>';
    }
    return s;
  }
  /* materials for the clear bottle: sugar is a heap of white crystals, pulp is a thick grainy puree, water is clear */
  var REAL_DEFS =
    '<filter id="fSug" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .53  0 0 0 0 .5  0 0 0 -2.2 1.35" result="spk"/>' +
    '<feComposite in="spk" in2="SourceGraphic" operator="in" result="s2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge></filter>' +
    '<filter id="fPulp" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".35 .9" numOctaves="3" seed="7" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .25  0 0 0 0 0  0 0 0 -1.6 .95" result="spk"/>' +
    '<feComposite in="spk" in2="SourceGraphic" operator="in" result="s2"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge></filter>' +
    '<linearGradient id="gWat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe7f3" stop-opacity=".8"/></linearGradient>' +
    '<linearGradient id="gSug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece8df"/></linearGradient>';
  /* small icons for the labels */
  function ico(x) {
    var c = x.c, k = x.k, sv = function (b) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + b + '</svg>'; };
    if (k === 'water') return sv('<path d="M12 2.5C9 7 6 10.3 6 14a6 6 0 0 0 12 0c0-3.7-3-7-6-11.5z" fill="#6cc3ee" stroke="#2f86b8" stroke-width="1.2"/><path d="M9.2 14.5a3 3 0 0 0 2.5 3" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>');
    if (k === 'sugar') return sv('<path d="M4 8l7-3.5 7 3.5v8l-7 3.5L4 16z" fill="#fff" stroke="#8c867a" stroke-width="1.2"/><path d="M4 8l7 3.5 7-3.5M11 11.5V19.5" stroke="#8c867a" stroke-width="1.2" fill="none"/><path d="M14 4l6 3v6" stroke="#b8b2a6" stroke-width="1" fill="none"/>');
    if (k === 'pulp') return sv('<path d="M12 6c4.5 0 8 3.4 8 7.6S16.4 21 12 21s-7.5-3-7.5-7.2S7.5 6 12 6z" fill="' + c + '" stroke="#b35c00" stroke-width="1.2"/><path d="M12 6c0-2 1.2-3.3 3-3.8" stroke="#2b8a3e" stroke-width="1.6" fill="none"/><path d="M13 4.8c1.8-1.6 4-1.5 5.2-.6-1.3 1.6-3.4 1.8-5.2.6z" fill="#40c057"/>');
    if (k === 'co2') return sv('<circle cx="8" cy="15" r="4" fill="#e7f5ff" stroke="#74a9cf" stroke-width="1.2"/><circle cx="15.5" cy="9" r="3" fill="#e7f5ff" stroke="#74a9cf" stroke-width="1.2"/><circle cx="17" cy="17" r="2" fill="#e7f5ff" stroke="#74a9cf" stroke-width="1.2"/><circle cx="9" cy="6" r="1.6" fill="#e7f5ff" stroke="#74a9cf"/>');
    if (k === 'acid' || k === 'cit3') return sv('<ellipse cx="12" cy="12.5" rx="8.5" ry="6.5" fill="' + (k === 'acid' ? '#ffe066' : '#ffec99') + '" stroke="#c9a400" stroke-width="1.2"/><path d="M12 6v13M5 12.5h14M7 8l10 9M17 8L7 17" stroke="#fff3bf" stroke-width="1"/>');
    if (k === 'caff') return sv('<ellipse cx="12" cy="12" rx="6.5" ry="8.5" transform="rotate(30 12 12)" fill="#8b5a3c" stroke="#5c3a24" stroke-width="1.2"/><path d="M9 6.5c3 3 3 8 6 11" stroke="#d8b49a" stroke-width="1.4" fill="none"/>');
    if (k === 'colour') return sv('<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z" fill="' + c + '" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/><circle cx="10" cy="14.5" r="1.6" fill="rgba(255,255,255,.6)"/>');
    if (k === 'flav') return sv('<path d="M5 19C5 10 11 4.5 20 4.5 20 13 14 19 5 19z" fill="#69db7c" stroke="#2b8a3e" stroke-width="1.2"/><path d="M5 19L14 10" stroke="#2b8a3e" stroke-width="1.2"/>');
    if (k === 'pres') return sv('<path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z" fill="#a5d8ff" stroke="#1971c2" stroke-width="1.2"/><path d="M9 12l2.2 2.2L15.5 10" stroke="#1971c2" stroke-width="1.6" fill="none"/>');
    if (k === 'salt') return sv('<path d="M8 9h8l1 11a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20z" fill="#f8f9fa" stroke="#868e96" stroke-width="1.2"/><path d="M8 9c0-3 1.8-5.5 4-5.5S16 6 16 9z" fill="#ced4da" stroke="#868e96" stroke-width="1.2"/><circle cx="11" cy="6.5" r=".7" fill="#495057"/><circle cx="13.2" cy="6.5" r=".7" fill="#495057"/><path d="M9.5 14h5" stroke="#dee2e6" stroke-width="1.5"/>');
    if (k === 'sweet') return sv('<rect x="5" y="7" width="14" height="10" rx="2" fill="' + c + '" stroke="#c2255c" stroke-width="1.2"/><path d="M5 12h14" stroke="#fff" stroke-width="1"/><text x="12" y="11" font-size="4.5" text-anchor="middle" fill="#a61e4d" font-weight="700">0 kcal</text>');
    if (k === 'taur') return sv('<path d="M8 4h8M9 4v5l-4 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-4-9V4" fill="#ebfbee" stroke="#2b8a3e" stroke-width="1.2"/><path d="M8 7h8" stroke="#2b8a3e" stroke-width="1"/><path d="M13 12l-3 5h3l-1 3 4-6h-3l1-2z" fill="#fab005"/>');
    if (k === 'vitc') return sv('<circle cx="12" cy="12" r="8.5" fill="#ffc078" stroke="#e8590c" stroke-width="1.2"/><path d="M15 9.2a4 4 0 1 0 0 5.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>');
    if (k === 'starch' || k === 'fibre') return sv('<path d="M12 22V8" stroke="#8a6a1f" stroke-width="1.4"/><path d="M12 8c-2-2-2-4 0-6 2 2 2 4 0 6zM12 13c-3 0-5-1.5-5-4.5 3 0 5 1.5 5 4.5zM12 13c3 0 5-1.5 5-4.5-3 0-5 1.5-5 4.5zM12 18c-3 0-5-1.5-5-4.5 3 0 5 1.5 5 4.5zM12 18c3 0 5-1.5 5-4.5-3 0-5 1.5-5 4.5z" fill="' + c + '" stroke="#8a6a1f"/>');
    if (k === 'protein') return sv('<path d="M6 7l6 4 6-4M12 11v7" stroke="#a65a2e" stroke-width="1.6"/><g fill="' + c + '" stroke="#a65a2e" stroke-width="1.2"><circle cx="6" cy="7" r="3"/><circle cx="18" cy="7" r="3"/><circle cx="12" cy="11.5" r="3"/><circle cx="12" cy="18.5" r="3"/></g>');
    if (k === 'fat') return sv('<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z" fill="' + c + '" stroke="#c99700" stroke-width="1.2"/>');
    if (k === 'nsug') return ico({ k: 'sugar', c: c });
    return sv('<path d="M9 3h6M10 3v5.5L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8.5V3" fill="#f8f9fa" stroke="#868e96" stroke-width="1.2"/><path d="M7 15h10l2 3.2a1.5 1.5 0 0 1-1.3 2.3H6.3A1.5 1.5 0 0 1 5 18.2z" fill="' + c + '"/>');
  }
  function bottle(id, p, clear) {
    var L = p.look, S = shp(p), TOP = S.top, cp = S.cap, bowl = p.shape === 'bowl', s = '<svg class="in-svg' + (bowl ? ' bowl' : '') + '" viewBox="' + (clear ? -24 : 0) + ' ' + (S.vy || 0) + ' ' + (clear ? 168 : 140) + ' ' + (S.vh || 320) + '" role="img" aria-label="' + (clear ? 'Separated ingredients' : (p.whole ? p.name[0] + ' in a bowl' : 'Bottle as sold')) + '">' +
      '<defs><clipPath id="cp' + id + '"><path d="' + S.d + (S.clip || '') + '"/></clipPath>' +
      '<linearGradient id="gl' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="lq' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + L.liquid2 + '"/><stop offset=".5" stop-color="' + L.liquid + '"/><stop offset="1" stop-color="' + L.liquid2 + '"/></linearGradient>' +
      '<pattern id="su' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fdfdfb"/><rect x="1" y="1" width="2" height="2" fill="#e6e2d8"/><rect x="4" y="3.5" width="1.6" height="1.6" fill="#ebe7de"/></pattern>' +
      (clear ? REAL_DEFS : '') + '</defs>' +
      (bowl ? '<path d="M50 300 H90 L94 308 H46 Z" fill="' + (clear ? '#d5e2e8' : '#dfe5e4') + '" stroke="#9fb3bf"/>' : '<rect x="' + cp[0] + '" y="' + cp[1] + '" width="' + cp[2] + '" height="' + cp[3] + '" rx="' + (p.shape === 'jar' ? 6 : 3) + '" fill="' + L.cap + '"/>' + (p.shape === 'jar' ? '<path d="M' + (cp[0] + 4) + ' ' + (cp[1] + 9) + 'h' + (cp[2] - 8) + 'M' + (cp[0] + 4) + ' ' + (cp[1] + 18) + 'h' + (cp[2] - 8) + '" stroke="rgba(0,0,0,.15)" stroke-width="2"/>' : '<path d="M' + cp[0] + ' ' + (cp[1] + 4) + 'h' + cp[2] + 'M' + cp[0] + ' ' + (cp[1] + 8) + 'h' + cp[2] + 'M' + cp[0] + ' ' + (cp[1] + 12) + 'h' + cp[2] + '" stroke="rgba(0,0,0,.18)"/>')) +
      '<g clip-path="url(#cp' + id + ')" class="in-fill">';
    if (!clear) {
      s += '<rect x="0" y="' + TOP + '" width="140" height="' + (BOT_Y - TOP + 4) + '" fill="url(#lq' + id + ')"/>' + (p.whole ? pieces(p) : '');
      if (L.fizz) for (var i = 0; i < 14; i++) s += '<circle class="in-bub" cx="' + (30 + (i * 37) % 80) + '" cy="' + (290 - (i * 53) % 200) + '" r="' + (1 + i % 3 * .6) + '" style="animation-delay:-' + (i * .37) + 's"/>';
      if (!bowl) s += '<rect x="20" y="150" width="100" height="70" fill="' + L.label + '"/><rect x="20" y="150" width="100" height="5" fill="rgba(255,255,255,.35)"/><rect x="20" y="215" width="100" height="5" fill="rgba(0,0,0,.15)"/>' +
        '<text x="70" y="191" text-anchor="middle" fill="' + L.labelInk + '" font-family="Poppins,sans-serif" font-weight="700" font-size="' + Math.min(22, Math.round(150 / sname(p).length)) + '">' + sname(p) + '</text>' +
        '<text x="70" y="210" text-anchor="middle" fill="' + L.labelInk + '" font-family="Nunito,sans-serif" font-weight="800" font-size="10" class="in-mlt"></text>';
    } else s += '<g class="in-layers"></g>';
    s += '</g><path d="' + S.d + '" fill="url(#gl' + id + ')" stroke="' + (clear ? '#9fb3bf' : 'rgba(0,0,0,.25)') + '" stroke-width="2"/>' + (bowl ? '<path d="M5 200 H135" stroke="' + (clear ? '#9fb3bf' : '#a9b6b4') + '" stroke-width="3" stroke-linecap="round"/>' : '') + (clear ? '<g class="in-tags"></g>' : '') + '</svg>' + (clear ? '<div class="in-tagbox" aria-hidden="true"></div>' : '');
    return s;
  }

  function render() {
    var root = $('#insideRoot'); if (!root) return;
    root.innerHTML =
      '<section class="st-card in-card"><div class="in-top">' +
      '<div class="in-dds">' + CATS.map(function (c) {
        return '<div class="in-dd" data-cat="' + c.k + '"><button type="button" class="in-ddb" aria-haspopup="true" aria-expanded="false"><span class="in-dde" aria-hidden="true">' + c.e + '</span><span class="in-ddt"><small>' + bi(c.n[0], c.n[1]) + '</small><b class="in-ddv"></b></span><span class="in-ddc" aria-hidden="true">▾</span></button>' +
          '<div class="in-ddm" role="menu">' + c.groups.map(function (g) {
            return '<p class="in-ddh">' + bi(g.n[0], g.n[1]) + '</p>' + g.items.map(function (k) { return '<button type="button" role="menuitemradio" data-p="' + k + '"><b>' + bi(P[k].name[0], P[k].name[1]) + '</b><small>' + bi(P[k].kind[0], P[k].kind[1]) + '</small></button>'; }).join('');
          }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="in-packs" role="group" aria-label="Pack size"></div></div>' +
      '<div class="in-stage"><figure class="in-fig"><div class="in-b" id="inA"></div><figcaption id="inCap"></figcaption></figure>' +
      '<div class="in-arrow" aria-hidden="true">→</div>' +
      '<figure class="in-fig"><div class="in-b in-clear" id="inB"></div><figcaption>' + bi('What is actually inside', 'असल में अंदर क्या है') + ' <button type="button" class="in-mix" id="inMix"></button></figcaption></figure></div><div class="in-legend" id="inLegend"></div>' +
      '</section>' +
      '<div class="in-cols"><section class="st-card in-scard"><div class="st-card-h"><h2 id="inSafeH"></h2></div><div id="inSafe"></div></section><section class="st-card in-kcard"><div class="st-card-h"><h2 id="inKpiH"></h2></div><div class="in-kpis" id="inKpis"></div></section><section class="st-card in-lcard"><div class="st-card-h"><h2 id="inListH"></h2><p id="inListP"></p></div><div class="in-list" id="inList"></div></section>' +
      '<section class="st-card in-bcard"><div class="st-card-h"><h2 id="inLabelH"></h2></div><p class="in-label" id="inLabel"></p><p class="in-srcs" id="inSrc"></p>' +
      '<div class="in-codes" id="inCodes">' + bi('<b>Numbers like 338 or 330</b> are INS codes, the international ID for a food additive. They are allowed in India by FSSAI in set limits.', '<b>338 या 330 जैसे नंबर</b> INS कोड हैं, यानी खाने में मिलाए जाने वाले पदार्थ की अंतरराष्ट्रीय पहचान। FSSAI तय सीमा में इनकी अनुमति देता है।') + '</div>' +
      '<p class="in-src" id="inSrcNote">' + bi('Sugar, energy, salt and caffeine are from the pack\'s nutrition table (per 100 ml for drinks, per 100 g for jams and sauces). Amounts marked ~ are not printed on the label; they are typical values or the legal limit. Recipes change, so check the pack in your hand.', 'चीनी, ऊर्जा, नमक और कैफ़ीन पैक की पोषण तालिका से हैं (पेय के लिए प्रति 100 ml, जैम और सॉस के लिए प्रति 100 g)। ~ वाली मात्रा लेबल पर नहीं छपती; ये सामान्य मात्रा या कानूनी सीमा हैं। रेसिपी बदल सकती है, इसलिए अपने हाथ के पैक को देखें।') + '</p></section></div>';
    function closeDD(except) { root.querySelectorAll('.in-dd.open').forEach(function (d) { if (d !== except) { d.classList.remove('open'); d.querySelector('.in-ddb').setAttribute('aria-expanded', 'false'); } }); }
    document.addEventListener('click', function (e) { if (!e.target.closest('.in-dd')) closeDD(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDD(); });
    root.addEventListener('click', function (e) {
      var db = e.target.closest('.in-ddb'); if (db) { var dd = db.parentNode, op = !dd.classList.contains('open'); closeDD(dd); dd.classList.toggle('open', op); db.setAttribute('aria-expanded', op); return; }
      var t = e.target.closest('[data-p]'); if (t) { st.p = t.dataset.p; save(); closeDD(); paint(true); return; }
      var m = e.target.closest('[data-ml]'); if (m) { st.ml[st.p] = +m.dataset.ml; paint(true); return; }
      var dd = e.target.closest('[data-dk]'); if (dd) {
        var key = dd.dataset.dk, it = DAY.filter(function (d) { return key === d.k || key === d.k + 'T'; })[0], mx = key.slice(-1) === 'T' ? 6 : it.max;
        day[key] = Math.max(0, Math.min(mx, (day[key] || 0) + +dd.dataset.dd)); saveDay(); $('#inSafe').innerHTML = safeHtml(P[st.p], st.ml[st.p]); return;
      }
      if (e.target.closest('#inDayReset')) { DAY.forEach(function (d) { day[d.k] = d.def; if (d.tsp != null) day[d.k + 'T'] = d.tsp; }); saveDay(); $('#inSafe').innerHTML = safeHtml(P[st.p], st.ml[st.p]); return; }
      if (e.target.closest('#inMix')) { st.sep = st.sep ? 0 : 1; tween(); }
    });
    paint(false);
  }

  /* separated layers: heavy and solid things settle to the bottom, the gas sits on top */
  function layers(p) {
    /* bottom to top: sugar crystals, fruit, every small additive as a thin band, water, the gas on top. Big layers keep
       their true share of the bottle; the small ones get a thin line each so they can be seen at all */
    var S = shp(p), TOP = S.top, THIN = S.thin || 2.2, H = BOT_Y - TOP, y = BOT_Y, out = [];
    var big = p.ing.filter(function (x) { return x.bulk; }), small = p.ing.filter(function (x) { return !x.bulk && !x.gas; }), gas = p.ing.filter(function (x) { return x.gas; });
    var tot = big.reduce(function (a, x) { return a + x.g * x.bulk; }, 0), room = H - THIN * (small.length + gas.length);
    function put(x, h) { var b = levelY(S, (BOT_Y - y) / H); y -= h; var t = levelY(S, Math.min(1, (BOT_Y - y) / H)); out.push({ x: x, y: t, h: b - t, thin: !x.bulk }); }
    ['salt', 'sugar', 'starch', 'fibre', 'protein', 'fat', 'pulp'].forEach(function (k) { big.forEach(function (x) { if (x.k === k) put(x, x.g * x.bulk / tot * room); }); });
    small.forEach(function (x) { put(x, THIN); });
    big.forEach(function (x) { if (x.k === 'water') put(x, x.g * x.bulk / tot * room); });
    gas.forEach(function (x) { put(x, THIN); });
    return out;
  }
  /* share of the drink by weight */
  function pct(x) { var t = P[st.p].ing.reduce(function (a, i) { return a + i.g; }, 0), v = x.g / t * 100; return (v >= 10 ? Math.round(v) : r1(v)) + '%'; }
  var anim = { u: 1, raf: 0 };
  function drawLayers() {
    var p = P[st.p], g = $('#inB .in-layers'); if (!g) return;
    var L = layers(p), u = anim.u, TOP = shp(p).top, H = BOT_Y - TOP, s = '', ml = st.ml[st.p], U = unit(p);
    /* u = 0: one mixed drink colour; u = 1: settled layers */
    s += '<g opacity="' + r1((1 - u) * (p.whole ? 1 : .9) * 100) / 100 + '"><rect x="0" y="' + TOP + '" width="140" height="' + (H + 4) + '" fill="' + p.look.liquid + '"/>' + (p.whole && u < 1 ? pieces(p) : '') + '</g><g opacity="' + r1(u * 100) / 100 + '">';
    L.forEach(function (l) {
      var y = r1(l.y), h = r1(l.h + .6), k = l.x.k;
      if (k === 'water') {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="url(#gWat)"/>' +
          '<path d="M0 ' + r1(l.y + .6) + ' H140" stroke="#fff" stroke-width="1.6" opacity=".9"/><path d="M0 ' + r1(l.y + 2) + ' H140" stroke="#9cc9de" stroke-width=".6" opacity=".7"/>';
      } else if (k === 'sugar' || k === 'salt') {
        /* a heap of crystals: bumpy top, grainy white body */
        var t0 = l.y, b0 = l.y + l.h >= BOT_Y - .01 ? BOT_Y + 4 : r1(l.y + l.h + .6), d = 'M0 ' + r1(t0 + 3);
        for (var x = 0; x <= 140; x += 10) d += ' Q' + (x + 5) + ' ' + r1(t0 + (x % 20 ? -1.6 : 1.4)) + ' ' + (x + 10) + ' ' + r1(t0 + 1 + ((x * 7) % 3) * .5);
        d += ' V' + b0 + ' H0 Z';
        s += '<path d="' + d + '" fill="' + (k === 'salt' ? '#e9ecef' : 'url(#gSug)') + '" filter="url(#fSug)"/>';
        for (var j = 0; j < 9; j++) s += '<path d="M' + (30 + (j * 23) % 80) + ' ' + r1(t0 + 4 + (j * 13) % Math.max(4, l.h - 6)) + 'l1.3 -1.3 1.3 1.3 -1.3 1.3z" fill="#fff" opacity=".95"/>';
      } else if (k === 'pulp') {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="' + l.x.c + '" filter="url(#fPulp)"/>' +
          '<path d="M0 ' + r1(l.y + .8) + ' C30 ' + r1(l.y - 1) + ' 50 ' + r1(l.y + 2.5) + ' 80 ' + r1(l.y + .6) + ' S120 ' + r1(l.y - .6) + ' 140 ' + r1(l.y + 1) + '" stroke="rgba(255,255,255,.55)" stroke-width="1.4" fill="none"/>';
      } else if (l.x.bulk) {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="' + l.x.c + '" filter="url(#fSug)"/><path d="M0 ' + y + ' H140" stroke="rgba(255,255,255,.8)" stroke-width="1"/>';
      } else if (l.x.gas) {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="#f1f9fd" opacity=".9"/>';
      } else {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="' + l.x.c + '"/><path d="M0 ' + y + ' H140" stroke="rgba(255,255,255,.75)" stroke-width=".35"/>';
      }
    });
    /* fizzy drinks: bubbles rising through the water */
    if (p.look.fizz) { var w = L.filter(function (l) { return l.x.k === 'water'; })[0]; if (w) for (var i = 0; i < 16; i++) s += '<circle class="in-bub" cx="' + (30 + (i * 29) % 80) + '" cy="' + r1(w.y + 6 + (i * 37) % Math.max(10, w.h - 10)) + '" r="' + (1 + i % 3 * .5) + '" style="animation-delay:-' + (i * .4) + 's" fill="none" stroke="#9cc9de" stroke-width=".5"/>'; }
    s += '</g>';
    g.innerHTML = s;

    /* labels: one per ingredient, in readable HTML beside the bottle, with a leader line to its layer. The spacing is
       worked out in screen pixels so the labels never overlap, whatever the size of the bottle on screen */
    var tags = $('#inB .in-tags'), box = $('#inB .in-tagbox'), svg = $('#inB svg'), leg = $('#inLegend'); if (!tags || !box || !svg) return;
    var narrow = window.innerWidth < 700;
    var S = shp(p), VY = S.vy || 0, VH = S.vh || 320, pxPerU = (svg.getBoundingClientRect().height || 400) / VH, rowPx = window.innerWidth < 700 ? 19 : 25, GAP = rowPx / pxPerU;
    var items = L.map(function (l) { return { l: l, ly: l.y + l.h / 2 }; }).sort(function (a, b) { return a.ly - b.ly; });
    var lo = VY + 12, hi = VY + VH - 8;
    items.forEach(function (it, i) { it.ty = Math.max(it.ly, i ? items[i - 1].ty + GAP : lo); });
    for (var q = items.length - 1; q >= 0; q--) { var cap = q === items.length - 1 ? hi : items[q + 1].ty - GAP; if (items[q].ty > cap) items[q].ty = cap; }
    var t = '', hb = '';
    items.forEach(function (it) {
      var l = it.l, amt = l.x.g * ml / 100, nm = l.x.s || l.x.n[0].replace(/\s*\(.*\)/, ''), nmHi = l.x.n[1].replace(/\s*\(.*\)/, '');
      var am = l.x.k === 'water' && !p.whole ? Math.round(amt) + ' ' + U : (l.x.est ? '~' : '') + fmtG(amt), share = l.thin ? '' : ' · ' + pct(l.x);
      var wall = r1(wallAt(S, it.ly) - (l.x.gas ? 14 : 0));
      if (!narrow) t += '<path d="M' + wall + ' ' + r1(it.ly) + ' H' + Math.max(124, wall) + ' L138 ' + r1(it.ty) + ' H144" fill="none" stroke="#7b8f9b" stroke-width=".7"/>';
      t += '<circle cx="' + wall + '" cy="' + r1(it.ly) + '" r="1.6" fill="' + (l.x.k === 'sugar' ? '#fff' : l.x.c) + '" stroke="#55687a" stroke-width=".5"/>';
      hb += '<div class="in-tag' + (l.thin ? ' thin' : '') + '" style="top:' + r1((it.ty - VY) / VH * 100) + '%">' + ico(l.x) + '<span><b>' + bi(nm, nmHi) + '</b> <em>' + am + share + '</em></span></div>';
    });
    /* a measuring scale down the left side, in ml (or g) of this pack */
    t += '<path d="M-3 ' + TOP + ' V' + BOT_Y + '" stroke="#8aa0ad" stroke-width=".7"/>';
    [0, .25, .5, .75, 1].forEach(function (f) {
      var yy = levelY(S, f);
      t += '<path d="M-6 ' + r1(yy) + ' H0" stroke="#8aa0ad" stroke-width=".7"/><text x="-7" y="' + r1(yy + 2.4) + '" text-anchor="end" class="in-sc">' + Math.round(ml * f) + '</text>';
    });
    t += '<text x="-3" y="' + (TOP - 7) + '" text-anchor="middle" class="in-sc">' + U + '</text>';
    tags.setAttribute('opacity', r1(u * 100) / 100); tags.innerHTML = t;
    if (narrow) { box.innerHTML = ''; if (leg) { leg.style.opacity = u; leg.innerHTML = hb; } }
    else { box.style.opacity = u; box.innerHTML = hb; if (leg) leg.innerHTML = ''; }
  }
  function tween() {
    cancelAnimationFrame(anim.raf); var a = anim.u, b = st.sep, t0 = performance.now();
    $('#inMix').innerHTML = st.sep ? bi('Mix it back', 'फिर से मिलाएं') : bi('Separate it', 'अलग करें');
    (function step(t) { var k = Math.min(1, (t - t0) / 900), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; anim.u = a + (b - a) * e; drawLayers(); if (k < 1) anim.raf = requestAnimationFrame(step); })(t0);
  }

  /* How much is safe: WHO free-sugar limits (sugar in fruit drinks and juices counts as free sugar too) and caffeine limits */
  function safeHtml(p, ml) {
    var sg = p.sugar, packG = sg * ml / 100, packK = p.kcal * ml / 100, caff = 0, U = unit(p), food = isFood(p);
    /* what one portion is called: a pack of a drink, a serving of jam or sauce */
    var pk = food ? ['serving', 'सर्विंग'] : ['pack', 'पैक'], One = food ? ['One serving', 'एक सर्विंग'] : ['One pack', 'एक पैक'];
    p.ing.forEach(function (x) { if (x.k === 'caff') caff = x.g * 1000; });
    /* the usual day */
    var base = 0, baseK = 0, teaCaff = 0, rows = '';
    DAY.forEach(function (d) {
      var n = day[d.k] || 0, tsp = d.tsp != null ? day[d.k + 'T'] : null, g = n * (tsp != null ? tsp * 4 : d.sug), kc = n * d.kcal + (tsp != null ? n * tsp * 16 : 0);
      base += g; baseK += kc; if (d.caff) teaCaff += n * d.caff;
      var step = function (key, val, lab) { return '<span class="in-step"><button type="button" data-dk="' + key + '" data-dd="-1" aria-label="Less">−</button><output>' + val + '</output><button type="button" data-dk="' + key + '" data-dd="1" aria-label="More">+</button>' + (lab ? '<small>' + lab + '</small>' : '') + '</span>'; };
      rows += '<div class="in-dr' + (n ? '' : ' off') + (tsp != null ? ' two' : '') + '"><span class="in-de" aria-hidden="true">' + d.e + '</span><span class="in-dn"><b>' + bi(d.n[0], d.n[1]) + '</b><small>' + bi(n + ' ' + d.u[0] + (n === 1 ? '' : 's'), n + ' ' + d.u[1]) + '</small></span>' +
        '<span class="in-dc">' + step(d.k, n) + (tsp != null ? step(d.k + 'T', tsp, bi('tsp/cup', 'चम्मच/कप')) : '') + '</span><span class="in-dg ' + (g ? 'has' : '') + '">' + (g ? r1(g) + ' g' : '0 g') + '</span></div>';
    });
    var leftI = 25 - base, leftM = 50 - base, withPack = base + packG;
    function mlFor(g) { if (g <= 0) return 0; var v = g / sg * 100; return food ? Math.round(v) : v >= 100 ? Math.round(v / 10) * 10 : Math.round(v / 5) * 5; }
    function fmt(g) {
      var v = mlFor(g); if (!v) return '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b><small>' + bi('limit already used', 'सीमा पहले ही पूरी') + '</small>';
      if (p.tbsp) { var tb = r1(v / p.tbsp); return '<b>' + v + ' g</b><small>' + bi('= ' + tb + ' tbsp', '= ' + tb + ' बड़ा चम्मच') + '</small>'; }
      var n = r1(v / ml); return '<b>' + v + ' ' + U + '</b><small>' + bi('= ' + n + ' pack' + (n > 1 ? 's' : ''), '= ' + n + ' पैक') + '</small>';
    }
    function row(ic, who, whoHi, v, exEn, exHi, tone) { return '<div class="in-sr ' + (tone || '') + '"><span class="in-si" aria-hidden="true">' + ic + '</span><div><b>' + bi(who, whoHi) + '</b>' + (exEn ? '<small>' + bi(exEn, exHi) + '</small>' : '') + '</div><span class="in-sv">' + v + '</span></div>'; }
    var scale = Math.max(55, withPack * 1.08), w = function (g) { return r1(Math.max(0, g) / scale * 100); };
    var verdictEn, verdictHi, tone;
    if (base >= 50) { tone = 'over'; verdictEn = 'Your usual day is already above the 50 g maximum, before any ' + sname(p) + '.'; verdictHi = p.name[1] + ' से पहले ही आपका दिन 50 g की अधिकतम सीमा से ऊपर है।'; }
    else if (base >= 25) { tone = 'warn'; verdictEn = 'Your usual day already uses up the ideal 25 g. Anything sweet takes you further over.'; verdictHi = 'आपका दिन पहले ही 25 g की आदर्श सीमा पूरी कर चुका है। कोई भी मीठी चीज़ इसे और बढ़ाएगी।'; }
    else if (withPack > 50) { tone = 'over'; verdictEn = One[0] + ' takes your day to ' + fmtG(withPack) + ': above even the 50 g maximum.'; verdictHi = One[1] + ' से आपका दिन ' + fmtG(withPack) + ' पर पहुंचता है: 50 g की अधिकतम सीमा से भी ऊपर।'; }
    else if (withPack > 25) { tone = 'warn'; verdictEn = One[0] + ' takes your day to ' + fmtG(withPack) + ': over the ideal 25 g, under the 50 g maximum.'; verdictHi = One[1] + ' से आपका दिन ' + fmtG(withPack) + ' पर पहुंचता है: 25 g की आदर्श सीमा से ऊपर, 50 g से नीचे।'; }
    else { tone = 'ok'; verdictEn = One[0] + ' keeps your day at ' + fmtG(withPack) + ', inside the ideal 25 g.'; verdictHi = One[1] + ' के साथ भी आपका दिन ' + fmtG(withPack) + ' पर है, 25 g की आदर्श सीमा के अंदर।'; }
    var h = '<div class="in-safe">' +
      '<div class="in-day"><div class="in-dh"><b>' + bi('Your usual day', 'आपका रोज़ का खाना') + '</b><button type="button" class="in-mix" id="inDayReset">' + bi('Reset', 'रीसेट') + '</button></div>' + rows +
      '<p class="in-dnote">' + bi('Rice, chapati, dal and sabji have almost no <b>free sugar</b>: their carbs are starch, which WHO does not count in the sugar limit. The sugar you stir into tea and milk does count.', 'चावल, चपाती, दाल और सब्ज़ी में लगभग कोई <b>फ्री शुगर</b> नहीं होती: इनके कार्ब स्टार्च हैं, जिन्हें WHO चीनी की सीमा में नहीं गिनता। चाय और दूध में डाली चीनी गिनी जाती है।') + '</p></div>' +
      '<div class="in-res">' +
      '<div class="in-stack"><div class="in-sbar2"><i class="b" style="width:' + w(base) + '%"></i><i class="d" style="width:' + w(packG) + '%"></i>' +
      '<em style="left:' + w(25) + '%"><span>' + bi('25 g ideal', '25 g आदर्श') + '</span></em><em style="left:' + w(50) + '%"><span>' + bi('50 g max', '50 g अधिकतम') + '</span></em></div>' +
      '<div class="in-key"><span><i class="b"></i>' + bi('Your day: ' + fmtG(base), 'आपका दिन: ' + fmtG(base)) + '</span><span><i class="d"></i>' + bi('+ ' + ml + ' ' + U + ' ' + sname(p) + ': ' + fmtG(packG), '+ ' + ml + ' ' + U + ' ' + p.name[1] + ': ' + fmtG(packG)) + '</span></div></div>' +
      '<p class="in-verdict ' + tone + '">' + bi(verdictEn, verdictHi) + '</p>' +
      '<p class="in-s2">' + bi('How much ' + p.name[0] + ' still fits in your day:', 'आपके दिन में अभी कितना ' + p.name[1] + ' बचता है:') + '</p>' +
      row('🧑', 'Adults, ideal', 'बड़े, आदर्श', fmt(leftI), Math.max(0, r1(leftI)) + ' g of the 25 g left', '25 g में से ' + Math.max(0, r1(leftI)) + ' g बचा', 'ok') +
      row('⚠️', 'Adults, upper limit', 'बड़े, अधिकतम सीमा', fmt(leftM), Math.max(0, r1(leftM)) + ' g of the 50 g left', '50 g में से ' + Math.max(0, r1(leftM)) + ' g बचा', 'warn') +
      (p.noKids ? row('🧒', 'Children 2 to 18', 'बच्चे 2 से 18 साल', '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b>', 'The label says it is not for children', 'लेबल के अनुसार बच्चों के लिए नहीं', 'over')
        : row('🧒', 'Children 2 to 18', 'बच्चे 2 से 18 साल', fmt(leftI), 'Same 25 g limit; better only as a rare treat', 'वही 25 g सीमा; कभी-कभार ही बेहतर', 'warn')) +
      row('👶', 'Under 2 years', '2 साल से छोटे', '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b>', 'No added sugar or sweet drinks at all', 'कोई चीनी या मीठा पेय नहीं', 'over');
    if (caff) {
      var cPack = caff * ml / 100;
      h += row('☕', 'Caffeine', 'कैफ़ीन', '<b>' + r1(cPack) + ' mg</b><small>' + bi('in this ' + pk[0], 'इस ' + pk[1] + ' में') + '</small>', 'Your tea already has ~' + teaCaff + ' mg of the 400 mg adult limit; for a 30 kg child the limit is 75 mg', 'आपकी चाय में पहले से ~' + teaCaff + ' mg है, बड़ों की सीमा 400 mg; 30 kg के बच्चे के लिए सीमा 75 mg', cPack > 75 ? 'warn' : 'ok');
    }
    if (p.salt >= .5) {
      var sPack = p.salt * ml / 100;
      h += row('🧂', 'Salt', 'नमक', '<b>' + r1(sPack) + ' g</b><small>' + bi('in this ' + pk[0], 'इस ' + pk[1] + ' में') + '</small>', Math.round(sPack / 5 * 100) + '% of the 5 g a day WHO limit. Dal, sabji and roti dough already bring most of that', 'WHO की रोज़ 5 g सीमा का ' + Math.round(sPack / 5 * 100) + '%। दाल, सब्ज़ी और आटे से पहले ही इसका ज़्यादातर हिस्सा आ जाता है', sPack >= 1 ? 'warn' : 'ok');
    }
    if (p.warn) h += row('🚫', 'Label warning', 'लेबल की चेतावनी', '', p.warn[0], p.warn[1], 'over');
    var dayK = baseK + packK;
    h += '<div class="in-syr">' + bi('<b>Calories:</b> your usual day ≈ ' + Math.round(baseK).toLocaleString('en-IN') + ' kcal. ' + One[0] + ' adds ' + Math.round(packK) + ' kcal (' + Math.round(packK / dayK * 100) + '% of the day), almost all of it from sugar.', '<b>कैलोरी:</b> आपका रोज़ का खाना ≈ ' + Math.round(baseK).toLocaleString('en-IN') + ' kcal। ' + One[1] + ' ' + Math.round(packK) + ' kcal (दिन का ' + Math.round(packK / dayK * 100) + '%) जोड़ता है, लगभग सब चीनी से।') +
      '<br>' + bi('<b>' + One[0] + ' every day for a year</b> = ' + r1(packG * 365 / 1000) + ' kg of sugar, enough for about ' + r1(packK * 365 / 7700) + ' kg of body fat if not burned off.', '<b>साल भर रोज़ ' + One[1] + '</b> = ' + r1(packG * 365 / 1000) + ' kg चीनी, जो न जलाने पर लगभग ' + r1(packK * 365 / 7700) + ' kg चर्बी बन सकती है।') + '</div>' +
      '<p class="in-snote">' + bi((food ? 'Safe habit: use a thin layer, not a thick spread; one tablespoon is plenty. Cutting one teaspoon from each cup of tea and milk frees 8 g a day. Better everyday choices: fresh fruit, homemade green or tomato chutney, peanut butter without added sugar.' : 'Safe habit: keep sweet drinks for now and then, not daily. Cutting one teaspoon from each cup of tea and milk frees 8 g a day. Better everyday drinks: water, plain nimbu pani, chaas, coconut water.'), (food ? 'सही आदत: पतली परत लगाएं, मोटी नहीं; एक बड़ा चम्मच काफ़ी है। चाय और दूध के हर कप से एक चम्मच चीनी कम करने से रोज़ 8 g बचते हैं। रोज़ के लिए बेहतर: ताज़ा फल, घर की हरी या टमाटर की चटनी, बिना चीनी वाला पीनट बटर।' : 'सही आदत: मीठे पेय कभी-कभार, रोज़ नहीं। चाय और दूध के हर कप से एक चम्मच चीनी कम करने से रोज़ 8 g बचते हैं। रोज़ के लिए बेहतर: पानी, बिना चीनी का नींबू पानी, छाछ, नारियल पानी।')) + '</p></div></div>';
    return h;
  }
  /* whole foods have no added sugar, so the sugar limits do not apply: show a sensible portion instead */
  function wholeHtml(p, g) {
    var kcal = Math.round(p.kcal * g / 100), def = p.def, dk = Math.round(p.kcal * def / 100), half = Math.round(def / 2);
    function row(ic, who, whoHi, v, en, hi, tone) { return '<div class="in-sr ' + tone + '"><span class="in-si" aria-hidden="true">' + ic + '</span><div><b>' + bi(who, whoHi) + '</b><small>' + bi(en, hi) + '</small></div><span class="in-sv">' + v + '</span></div>'; }
    return '<div class="in-safe whole"><div class="in-res">' +
      '<p class="in-verdict ok">' + bi('No added sugar, salt or additives. ' + g + ' g is ' + kcal + ' kcal, so the portion is the main thing to watch.', 'ऊपर से चीनी, नमक या एडिटिव नहीं। ' + g + ' g में ' + kcal + ' kcal हैं, इसलिए बस मात्रा का ध्यान रखें।') + '</p>' +
      row('🧑', 'Adults', 'बड़े', '<b>' + def + ' g</b><small>' + measure(p, def) + '</small>', 'A sensible snack portion, ' + dk + ' kcal', 'नाश्ते की सही मात्रा, ' + dk + ' kcal', 'ok') +
      row('🧒', 'Children 4 and above', '4 साल और उससे बड़े बच्चे', '<b>' + half + ' g</b><small>' + measure(p, half) + '</small>', 'A small portion, sitting down and chewing well', 'छोटी मात्रा, बैठकर और अच्छे से चबाकर', 'ok') +
      row('👶', 'Under 4 years', '4 साल से छोटे', p.noTiny ? '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b>' : '<b>' + bi('Not whole', 'साबुत नहीं') + '</b>', p.kids[0], p.kids[1], p.noTiny ? 'over' : 'warn') +
      row('🧈', 'Ghee, oil or butter', 'घी, तेल या मक्खन', '<b>+45 kcal</b><small>' + bi('per teaspoon', 'हर चम्मच') + '</small>', 'One teaspoon is enough to roast a big bowl', 'एक बड़ी कटोरी भूनने के लिए एक चम्मच काफ़ी है', 'warn') +
      row('🧂', 'Salt', 'नमक', '<b>' + bi('A pinch', 'एक चुटकी') + '</b>', 'The WHO limit is 5 g a day from all food. Try jeera, haldi or black pepper instead', 'WHO की सीमा सारे खाने से दिन में 5 g है। इसकी जगह जीरा, हल्दी या काली मिर्च डालें', 'warn') +
      '<p class="in-snote">' + bi('It is still mostly starch. If you have diabetes, count it as part of your carbs and eat it with chana, nuts or curd. Flavoured packets (cheese, caramel, peri peri) add salt, sugar and oil, so read their labels.', 'इसमें ज़्यादातर स्टार्च ही है। डायबिटीज़ हो तो इसे अपने कार्ब में गिनें और चना, मेवे या दही के साथ खाएं। फ्लेवर वाले पैकेट (चीज़, कैरमल, पेरी पेरी) में नमक, चीनी और तेल मिला होता है, इसलिए लेबल पढ़ें।') + '</p></div></div>';
  }
  function paint(again) {
    var p = P[st.p], ml = st.ml[st.p], f = ml / 100, U = unit(p), food = isFood(p), cat = catOf(st.p);
    document.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.p === st.p); });
    document.querySelectorAll('.in-dd').forEach(function (d) {
      var on = d.dataset.cat === cat.k; d.classList.toggle('on', on);
      d.querySelector('.in-ddv').innerHTML = on ? bi(sname(p), p.name[1]) : bi('Choose', 'चुनें');
    });
    $('#inSafeH').innerHTML = food ? bi('How much is safe to eat?', 'कितना खाना सुरक्षित है?') : bi('How much is safe to drink?', 'कितना पीना सुरक्षित है?');
    $('#inCap').innerHTML = p.whole ? bi(p.name[0] + ', as you eat it', p.name[1] + ', जैसा आप खाते हैं') : bi('As you buy it', 'जैसा आप खरीदते हैं');
    $('#inListH').innerHTML = p.whole ? bi('What it is made of', 'यह किससे बना है') : bi('Ingredients, measured', 'सामग्री, नाप के साथ');
    $('#inListP').innerHTML = p.whole ? bi('One natural food, split into its nutrients. Amounts for the size you picked.', 'एक प्राकृतिक खाना, उसके पोषक तत्वों में बांटा हुआ। आपके चुने साइज़ के हिसाब से मात्रा।')
      : bi('Amounts for the size you picked. Labels list ingredients from most to least by weight.', 'आपके चुने साइज़ के हिसाब से मात्रा। लेबल पर सामग्री सबसे ज़्यादा से सबसे कम वज़न के क्रम में लिखी होती है।');
    $('#inLabelH').innerHTML = p.whole ? bi('What should be in the pack', 'पैक में क्या होना चाहिए') : bi('What the label says', 'लेबल पर क्या लिखा है');
    $('#inCodes').hidden = $('#inSrcNote').hidden = !!p.whole;
    $('#inKpiH').innerHTML = food ? bi('In this serving', 'इस सर्विंग में') : bi('In this pack', 'इस पैक में');
    $('.in-packs').innerHTML = p.packs.map(function (m) { var tb = measure(p, m); return '<button type="button" data-ml="' + m + '" aria-pressed="' + (m === ml) + '">' + m + ' ' + U + (tb ? ' <small>' + tb + '</small>' : '') + '</button>'; }).join('');
    $('#inA').innerHTML = bottle('inA', p, false); $('#inB').innerHTML = bottle('inB', p, true);
    if (!p.whole) $('#inA .in-mlt').textContent = food ? p.net : ml + ' ml';
    var sug = p.sugar * f, add = p.added * f, tsp = add / 4, kcal = p.kcal * f, walk = Math.round(kcal / 4.5);
    var who = Math.round(add / 25 * 100);
    $('#inKpis').innerHTML = p.whole ?
      '<div class="in-k"><b>0</b><span>' + bi('teaspoons of added sugar', 'चम्मच ऊपर से मिली चीनी') + '</span></div>' +
      '<div class="in-k"><b>' + fmtG(p.protein * f) + '</b><span>' + bi('protein', 'प्रोटीन') + '</span></div>' +
      '<div class="in-k"><b>' + Math.round(kcal) + '</b><span>' + bi('kcal, about ' + walk + ' min of brisk walking', 'kcal, लगभग ' + walk + ' मिनट तेज़ चलना') + '</span></div>' +
      '<div class="in-k"><b>' + fmtG(p.fat * f) + '</b><span>' + bi('natural fat', 'प्राकृतिक वसा') + '</span></div>' :
      '<div class="in-k sug"><b>' + r1(tsp) + '</b><span>' + bi('teaspoons of added sugar', 'चम्मच ऊपर से मिली चीनी') + '</span><i class="in-tsp">' + new Array(Math.min(30, Math.round(tsp)) + 1).join('<em></em>') + '</i></div>' +
      '<div class="in-k"><b>' + who + '%</b><span>' + bi('of the WHO daily ideal (25 g)', 'WHO की रोज़ की आदर्श सीमा (25 g) का') + '</span></div>' +
      '<div class="in-k"><b>' + Math.round(kcal) + '</b><span>' + bi('kcal, about ' + walk + ' min of brisk walking', 'kcal, लगभग ' + walk + ' मिनट तेज़ चलना') + '</span></div>' +
      '<div class="in-k"><b>' + fmtG(sug) + '</b><span>' + bi('total sugar' + (p.sugarEst ? ' (estimated from the energy value)' : '') + ' in this ' + (food ? 'serving' : 'pack'), 'इस ' + (food ? 'सर्विंग' : 'पैक') + ' में कुल चीनी' + (p.sugarEst ? ' (ऊर्जा मान से अनुमान)' : '')) + '</span></div>';
    $('#inLabel').innerHTML = bi(p.label, p.labelHi);
    $('#inSrc').innerHTML = '<b>' + bi('Source', 'स्रोत') + ':</b> ' + (p.src || []).map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener nofollow">' + x[0] + '</a>'; }).join(' · ') +
      (p.note ? '<span class="in-disc"><b>' + bi('Disclaimer', 'अस्वीकरण') + ':</b> ' + bi(p.note[0], p.note[1]) + '</span>' : '');
    $('#inSafe').innerHTML = p.whole ? wholeHtml(p, ml) : safeHtml(p, ml);
    var tiny = p.ing.filter(function (x) { return !x.bulk && !x.gas; }).reduce(function (a, x) { return a + x.g; }, 0) * f;
    $('#inList').innerHTML = p.ing.map(function (x) {
      var amt = x.g * f, show = x.k === 'water' && !p.whole ? Math.round(amt) + ' ' + U : (x.est ? '~' : '') + fmtG(amt), extra = '';
      if (x.k === 'sugar' || x.k === 'salt') extra = bi(r1(amt / (x.k === 'salt' ? 6 : 4)) + ' tsp', r1(amt / (x.k === 'salt' ? 6 : 4)) + ' चम्मच');
      if (x.k === 'caff') extra = bi('a cup of chai has ~40 mg', 'एक कप चाय में ~40 mg');
      if (x.k === 'pulp' && x.n[0] === 'Mango pulp') { var mg = amt / 120, me = mg < .35 ? 'a quarter of a small mango' : mg < .75 ? 'half a small mango' : r1(mg) + ' small mango' + (mg >= 1.5 ? 'es' : ''), mh = mg < .35 ? 'एक छोटे आम का चौथाई' : mg < .75 ? 'आधा छोटा आम' : r1(mg) + ' छोटे आम'; extra = bi('≈ ' + me, '≈ ' + mh); }
      return '<div class="in-row"><i style="background:' + x.c + '"></i><div><b>' + bi(x.n[0], x.n[1]) + '</b><small>' + bi(x.w[0], x.w[1]) + '</small></div><span><b>' + show + '</b>' + (extra ? '<small>' + extra + '</small>' : '') + '</span></div>';
    }).join('') + (function () {
      var big = p.ing.filter(function (x) { return x.bulk || x.gas; });
      var en = big.map(function (x) { return x.gas ? 'gas' : (x.s || x.n[0]).replace(/\s*\(.*\)/, '').toLowerCase(); }), hi = big.map(function (x) { return x.gas ? 'गैस' : x.n[1].replace(/\s*\(.*\)/, ''); });
      function join(a, w) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + w + ' ' + a[a.length - 1]; }
      var q = tiny < 1.2 ? ['under a quarter teaspoon', 'चौथाई चम्मच से भी कम'] : tiny < 5 ? ['under a teaspoon', 'एक चम्मच से भी कम'] : ['about ' + r1(tiny / 5) + ' teaspoons', 'लगभग ' + r1(tiny / 5) + ' चम्मच'];
      return '<p class="in-tiny">' + bi('Everything except ' + join(en, 'and') + ' together weighs only about ' + fmtG(tiny) + ', ' + q[0] + '.', join(hi, 'और') + ' को छोड़कर बाकी सब मिलकर सिर्फ़ लगभग ' + fmtG(tiny) + ' है, ' + q[1] + '।') + '</p>';
    })();
    anim.u = 0; st.sep = 1; tween();
  }

  function init() { render(); var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawLayers, 120); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
