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
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, natural colour (150d), added flavours (natural flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, प्राकृतिक रंग (150d), मिलाए गए फ्लेवर (प्राकृतिक फ्लेवरिंग पदार्थ)',
      kcal: 42, sugar: 10.6, added: 10.6,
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
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, colour (150d), added flavours',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, रंग (150d), मिलाए गए फ्लेवर',
      kcal: 42, sugar: 10.6, added: 10.6,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93.3, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.6, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .03, est: 1, n: ['Phosphoric acid (338)', 'फॉस्फोरिक एसिड (338)'], w: ['The sharp bite. Makes the drink very acidic, hard on teeth.', 'तीखा स्वाद। ड्रिंक को बहुत एसिडिक बनाता है, दांतों के लिए नुकसानदेह।'] },
        { k: 'colour', c: '#6b3415', g: .1, est: 1, n: ['Caramel colour (150d)', 'कैरमल रंग (150d)'], w: ['The dark brown colour.', 'गहरा भूरा रंग।'] },
        { k: 'caff', c: '#b5838d', g: .0083, n: ['Caffeine', 'कैफ़ीन'], w: ['A mild stimulant, the same one in tea and coffee.', 'हल्का उत्तेजक, वही जो चाय और कॉफ़ी में होता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['A cola flavour mix with a spicier, stronger taste.', 'कोला फ्लेवर का मिश्रण, ज़्यादा तीखा और तेज़ स्वाद।'] }
      ]
    },
    sprite: {
      name: ['Sprite', 'स्प्राइट'], kind: ['Lemon-lime soda', 'नींबू-लाइम सोडा'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#dcefc9', liquid2: '#eaf6dd', label: '#00843d', labelInk: '#fff', cap: '#00843d', fizz: true },
      label: 'Carbonated water, sugar, acidity regulators (330, 331(iii)), preservative (211), flavours (natural flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331(iii)), प्रिज़र्वेटिव (211), फ्लेवर (प्राकृतिक फ्लेवरिंग पदार्थ)',
      kcal: 49, sugar: 12.2, added: 12.2,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 91.6, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 12.2, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, a little more than in cola.', 'सादी चीनी, कोला से थोड़ी ज़्यादा।'] },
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
      label: 'Water, mango pulp (18.8%), sugar, acidity regulators (330, 331(iii)), antioxidant (300), colour, added flavours',
      labelHi: 'पानी, आम का गूदा (18.8%), चीनी, अम्लता नियामक (330, 331(iii)), एंटीऑक्सिडेंट (300), रंग, मिलाए गए फ्लेवर',
      kcal: 63, sugar: 14.9, added: 12.3,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 74.6, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient, about three quarters of the drink.', 'सबसे बड़ा हिस्सा, ड्रिंक का लगभग तीन-चौथाई।'] },
        { k: 'pulp', c: '#f59f00', g: 18.8, bulk: 1 / 1.05, n: ['Mango pulp', 'आम का गूदा'], w: ['The real fruit part, partly Alphonso mango. It brings about 2.6 g of natural sugar per 100 ml.', 'असली फल वाला हिस्सा, कुछ अल्फांसो आम का। इसमें प्रति 100 ml लगभग 2.6 g प्राकृतिक चीनी होती है।'] },
        { k: 'sugar', c: '#ffffff', g: 12.3, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Cane sugar added on top of the mango’s own sugar.', 'आम की अपनी मिठास के ऊपर से डाली गई चीनी।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep.', 'खट्टापन देता है और ड्रिंक को टिकाता है।'] },
        { k: 'cit3', c: '#ffe8cc', g: .03, est: 1, n: ['Sodium citrate (331(iii))', 'सोडियम साइट्रेट (331(iii))'], w: ['Balances the sourness.', 'खट्टेपन को संतुलित करता है।'] },
        { k: 'vitc', c: '#ffd8a8', g: .02, est: 1, n: ['Vitamin C (300)', 'विटामिन C (300)'], w: ['An antioxidant so the colour and taste do not spoil.', 'एंटीऑक्सिडेंट, ताकि रंग और स्वाद खराब न हो।'] },
        { k: 'colour', c: '#ff922b', g: .005, est: 1, n: ['Colour', 'रंग'], w: ['Makes the drink a brighter mango yellow.', 'ड्रिंक को ज़्यादा चमकीला आम-पीला बनाता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Mango flavouring to make the taste stronger.', 'आम का फ्लेवर, ताकि स्वाद तेज़ लगे।'] }
      ]
    },
    real: {
      name: ['Real Fruit Power', 'रियल फ्रूट पावर'], kind: ['Mixed fruit juice drink', 'मिक्स्ड फ्रूट जूस ड्रिंक'], packs: [180, 1000], def: 180,
      look: { liquid: '#f8b73a', liquid2: '#fbc95a', label: '#e8590c', labelInk: '#fff', cap: '#e8590c', fizz: false },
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
      label: 'Carbonated water, sugar, acidity regulators (330, 331(iii)), stabilisers (414, 471), preservative (211), flavours',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330, 331(iii)), स्टेबलाइज़र (414, 471), प्रिज़र्वेटिव (211), फ्लेवर',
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
      label: 'Carbonated water, sugar, acidity regulator (330), stabilisers (414, 445), preservative (211), colour (110), flavours (natural and nature-identical flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (330), स्टेबलाइज़र (414, 445), प्रिज़र्वेटिव (211), रंग (110), फ्लेवर (प्राकृतिक और प्रकृति-समान फ्लेवरिंग पदार्थ)',
      kcal: 52, sugar: 13, added: 13,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 91.7, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle, made fizzy with gas. No orange juice at all.', 'बोतल का ज़्यादातर हिस्सा, जिसमें गैस मिलाई जाती है। संतरे का रस बिल्कुल नहीं।'] },
        { k: 'sugar', c: '#ffffff', g: 13, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar, more than in cola.', 'सादी चीनी, कोला से ज़्यादा।'] },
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
    }
  };
  var ORDER = ['coke', 'pepsi', 'thums', 'sprite', 'sevenup', 'limca', 'dew', 'fanta', 'mirinda', 'frooti', 'maaza', 'real'];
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
  var TOP = 70, BOT_Y = 302; /* drink fills from TOP down to the base */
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
    if (k === 'vitc') return sv('<circle cx="12" cy="12" r="8.5" fill="#ffc078" stroke="#e8590c" stroke-width="1.2"/><path d="M15 9.2a4 4 0 1 0 0 5.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>');
    return sv('<path d="M9 3h6M10 3v5.5L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8.5V3" fill="#f8f9fa" stroke="#868e96" stroke-width="1.2"/><path d="M7 15h10l2 3.2a1.5 1.5 0 0 1-1.3 2.3H6.3A1.5 1.5 0 0 1 5 18.2z" fill="' + c + '"/>');
  }
  function bottle(id, p, clear) {
    var L = p.look, s = '<svg class="in-svg" viewBox="' + (clear ? '-24 0 168' : '0 0 140') + ' 320" role="img" aria-label="' + (clear ? 'Separated ingredients' : 'Bottle as sold') + '">' +
      '<defs><clipPath id="cp' + id + '"><path d="' + BOT + '"/></clipPath>' +
      '<linearGradient id="gl' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="lq' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + L.liquid2 + '"/><stop offset=".5" stop-color="' + L.liquid + '"/><stop offset="1" stop-color="' + L.liquid2 + '"/></linearGradient>' +
      '<pattern id="su' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fdfdfb"/><rect x="1" y="1" width="2" height="2" fill="#e6e2d8"/><rect x="4" y="3.5" width="1.6" height="1.6" fill="#ebe7de"/></pattern>' +
      (clear ? REAL_DEFS : '') + '</defs>' +
      '<rect x="56" y="6" width="28" height="18" rx="3" fill="' + L.cap + '"/><path d="M56 10h28M56 14h28M56 18h28" stroke="rgba(0,0,0,.18)"/>' +
      '<g clip-path="url(#cp' + id + ')" class="in-fill">';
    if (!clear) {
      s += '<rect x="0" y="' + TOP + '" width="140" height="' + (BOT_Y - TOP + 4) + '" fill="url(#lq' + id + ')"/>';
      if (L.fizz) for (var i = 0; i < 14; i++) s += '<circle class="in-bub" cx="' + (30 + (i * 37) % 80) + '" cy="' + (290 - (i * 53) % 200) + '" r="' + (1 + i % 3 * .6) + '" style="animation-delay:-' + (i * .37) + 's"/>';
      s += '<rect x="20" y="150" width="100" height="70" fill="' + L.label + '"/><rect x="20" y="150" width="100" height="5" fill="rgba(255,255,255,.35)"/><rect x="20" y="215" width="100" height="5" fill="rgba(0,0,0,.15)"/>' +
        '<text x="70" y="191" text-anchor="middle" fill="' + L.labelInk + '" font-family="Poppins,sans-serif" font-weight="700" font-size="' + Math.min(22, Math.round(150 / p.name[0].length)) + '">' + p.name[0] + '</text>' +
        '<text x="70" y="210" text-anchor="middle" fill="' + L.labelInk + '" font-family="Nunito,sans-serif" font-weight="800" font-size="10" class="in-mlt"></text>';
    } else s += '<g class="in-layers"></g>';
    s += '</g><path d="' + BOT + '" fill="url(#gl' + id + ')" stroke="' + (clear ? '#9fb3bf' : 'rgba(0,0,0,.25)') + '" stroke-width="2"/>' + (clear ? '<g class="in-tags"></g>' : '') + '</svg>' + (clear ? '<div class="in-tagbox" aria-hidden="true"></div>' : '');
    return s;
  }

  function render() {
    var root = $('#insideRoot'); if (!root) return;
    root.innerHTML =
      '<section class="st-card in-card"><div class="in-top">' +
      '<div class="in-tabs" role="tablist" aria-label="Product">' + ORDER.map(function (k) { return '<button type="button" role="tab" data-p="' + k + '" title="' + P[k].kind[0] + '"><b>' + bi(P[k].name[0], P[k].name[1]) + '</b></button>'; }).join('') + '</div>' +
      '<div class="in-packs" role="group" aria-label="Pack size"></div></div>' +
      '<div class="in-stage"><figure class="in-fig"><div class="in-b" id="inA"></div><figcaption>' + bi('As you buy it', 'जैसा आप खरीदते हैं') + '</figcaption></figure>' +
      '<div class="in-arrow" aria-hidden="true">→</div>' +
      '<figure class="in-fig"><div class="in-b in-clear" id="inB"></div><figcaption>' + bi('What is actually inside', 'असल में अंदर क्या है') + ' <button type="button" class="in-mix" id="inMix"></button></figcaption></figure></div><div class="in-legend" id="inLegend"></div>' +
      '</section>' +
      '<div class="in-cols"><section class="st-card in-scard"><div class="st-card-h"><h2>' + bi('How much is safe to drink?', 'कितना पीना सुरक्षित है?') + '</h2></div><div id="inSafe"></div></section><section class="st-card in-kcard"><div class="st-card-h"><h2>' + bi('In this pack', 'इस पैक में') + '</h2></div><div class="in-kpis" id="inKpis"></div></section><section class="st-card in-lcard"><div class="st-card-h"><h2>' + bi('Ingredients, measured', 'सामग्री, नाप के साथ') + '</h2><p>' + bi('Amounts for the pack size you picked. Labels list ingredients from most to least by weight.', 'आपके चुने पैक के हिसाब से मात्रा। लेबल पर सामग्री सबसे ज़्यादा से सबसे कम वज़न के क्रम में लिखी होती है।') + '</p></div><div class="in-list" id="inList"></div></section>' +
      '<section class="st-card in-bcard"><div class="st-card-h"><h2>' + bi('What the label says', 'लेबल पर क्या लिखा है') + '</h2></div><p class="in-label" id="inLabel"></p>' +
      '<div class="in-codes">' + bi('<b>Numbers like 338 or 330</b> are INS codes, the international ID for a food additive. They are allowed in India by FSSAI in set limits.', '<b>338 या 330 जैसे नंबर</b> INS कोड हैं, यानी खाने में मिलाए जाने वाले पदार्थ की अंतरराष्ट्रीय पहचान। FSSAI तय सीमा में इनकी अनुमति देता है।') + '</div>' +
      '<p class="in-src">' + bi('Sugar, energy and caffeine are from the pack\'s per 100 ml nutrition table. Amounts marked ~ are not printed on the label; they are typical values or the legal limit. Recipes change, so check the pack in your hand.', 'चीनी, ऊर्जा और कैफ़ीन पैक की प्रति 100 ml पोषण तालिका से हैं। ~ वाली मात्रा लेबल पर नहीं छपती; ये सामान्य मात्रा या कानूनी सीमा हैं। रेसिपी बदल सकती है, इसलिए अपने हाथ के पैक को देखें।') + '</p></section></div>';
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-p]'); if (t) { st.p = t.dataset.p; save(); paint(true); return; }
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
    var THIN = 2.2, H = BOT_Y - TOP, y = BOT_Y, out = [];
    var big = p.ing.filter(function (x) { return x.bulk; }), small = p.ing.filter(function (x) { return !x.bulk && !x.gas; }), gas = p.ing.filter(function (x) { return x.gas; });
    var tot = big.reduce(function (a, x) { return a + x.g * x.bulk; }, 0), room = H - THIN * (small.length + gas.length);
    function put(x, h) { y -= h; out.push({ x: x, y: y, h: h, thin: !x.bulk }); }
    ['sugar', 'pulp'].forEach(function (k) { big.forEach(function (x) { if (x.k === k) put(x, x.g * x.bulk / tot * room); }); });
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
    var L = layers(p), u = anim.u, H = BOT_Y - TOP, s = '', ml = st.ml[st.p];
    /* u = 0: one mixed drink colour; u = 1: settled layers */
    s += '<rect x="0" y="' + TOP + '" width="140" height="' + (H + 4) + '" fill="' + p.look.liquid + '" opacity="' + r1((1 - u) * .9 * 100) / 100 + '"/><g opacity="' + r1(u * 100) / 100 + '">';
    L.forEach(function (l) {
      var y = r1(l.y), h = r1(l.h + .6), k = l.x.k;
      if (k === 'water') {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="url(#gWat)"/>' +
          '<path d="M0 ' + r1(l.y + .6) + ' H140" stroke="#fff" stroke-width="1.6" opacity=".9"/><path d="M0 ' + r1(l.y + 2) + ' H140" stroke="#9cc9de" stroke-width=".6" opacity=".7"/>';
      } else if (k === 'sugar') {
        /* a heap of crystals: bumpy top, grainy white body */
        var t0 = l.y, b0 = BOT_Y + 4, d = 'M0 ' + r1(t0 + 3);
        for (var x = 0; x <= 140; x += 10) d += ' Q' + (x + 5) + ' ' + r1(t0 + (x % 20 ? -1.6 : 1.4)) + ' ' + (x + 10) + ' ' + r1(t0 + 1 + ((x * 7) % 3) * .5);
        d += ' V' + b0 + ' H0 Z';
        s += '<path d="' + d + '" fill="url(#gSug)" filter="url(#fSug)"/>';
        for (var j = 0; j < 9; j++) s += '<path d="M' + (30 + (j * 23) % 80) + ' ' + r1(t0 + 4 + (j * 13) % Math.max(4, l.h - 6)) + 'l1.3 -1.3 1.3 1.3 -1.3 1.3z" fill="#fff" opacity=".95"/>';
      } else if (k === 'pulp') {
        s += '<rect x="0" y="' + y + '" width="140" height="' + h + '" fill="' + l.x.c + '" filter="url(#fPulp)"/>' +
          '<path d="M0 ' + r1(l.y + .8) + ' C30 ' + r1(l.y - 1) + ' 50 ' + r1(l.y + 2.5) + ' 80 ' + r1(l.y + .6) + ' S120 ' + r1(l.y - .6) + ' 140 ' + r1(l.y + 1) + '" stroke="rgba(255,255,255,.55)" stroke-width="1.4" fill="none"/>';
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
    var pxPerU = (svg.getBoundingClientRect().height || 400) / 320, rowPx = window.innerWidth < 700 ? 19 : 25, GAP = rowPx / pxPerU;
    var items = L.map(function (l) { return { l: l, ly: l.y + l.h / 2 }; }).sort(function (a, b) { return a.ly - b.ly; });
    var lo = 12, hi = 312;
    items.forEach(function (it, i) { it.ty = Math.max(it.ly, i ? items[i - 1].ty + GAP : lo); });
    for (var q = items.length - 1; q >= 0; q--) { var cap = q === items.length - 1 ? hi : items[q + 1].ty - GAP; if (items[q].ty > cap) items[q].ty = cap; }
    var t = '', hb = '';
    items.forEach(function (it) {
      var l = it.l, amt = l.x.g * ml / 100, nm = l.x.s || l.x.n[0].replace(/\s*\(.*\)/, ''), nmHi = l.x.n[1].replace(/\s*\(.*\)/, '');
      var am = l.x.k === 'water' ? Math.round(amt) + ' ml' : (l.x.est ? '~' : '') + fmtG(amt), share = l.thin ? '' : ' · ' + pct(l.x);
      var wall = l.x.gas ? 100 : 114;
      if (!narrow) t += '<path d="M' + wall + ' ' + r1(it.ly) + ' H124 L136 ' + r1(it.ty) + ' H144" fill="none" stroke="#7b8f9b" stroke-width=".7"/>';
      t += '<circle cx="' + wall + '" cy="' + r1(it.ly) + '" r="1.6" fill="' + (l.x.k === 'sugar' ? '#fff' : l.x.c) + '" stroke="#55687a" stroke-width=".5"/>';
      if (false) t += '<path d="M' + wall + ' ' + r1(it.ly) + ' H124 L136 ' + r1(it.ty) + ' H144" fill="none" stroke="#7b8f9b" stroke-width=".7"/><circle cx="' + wall + '" cy="' + r1(it.ly) + '" r="1.6" fill="' + (l.x.k === 'sugar' ? '#fff' : l.x.c) + '" stroke="#55687a" stroke-width=".5"/>';
      hb += '<div class="in-tag' + (l.thin ? ' thin' : '') + '" style="top:' + r1(it.ty / 320 * 100) + '%">' + ico(l.x) + '<span><b>' + bi(nm, nmHi) + '</b> <em>' + am + share + '</em></span></div>';
    });
    /* a measuring scale down the left side, in ml of this pack */
    t += '<path d="M-3 ' + TOP + ' V' + BOT_Y + '" stroke="#8aa0ad" stroke-width=".7"/>';
    [0, .25, .5, .75, 1].forEach(function (f) {
      var yy = BOT_Y - f * (BOT_Y - TOP);
      t += '<path d="M-6 ' + r1(yy) + ' H0" stroke="#8aa0ad" stroke-width=".7"/><text x="-7" y="' + r1(yy + 2.4) + '" text-anchor="end" class="in-sc">' + Math.round(ml * f) + '</text>';
    });
    t += '<text x="-3" y="' + (TOP - 7) + '" text-anchor="middle" class="in-sc">ml</text>';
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
    var sg = p.sugar, packG = sg * ml / 100, packK = p.kcal * ml / 100, caff = 0;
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
    function mlFor(g) { if (g <= 0) return 0; var v = g / sg * 100; return v >= 100 ? Math.round(v / 10) * 10 : Math.round(v / 5) * 5; }
    function fmt(g) { var v = mlFor(g); if (!v) return '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b><small>' + bi('limit already used', 'सीमा पहले ही पूरी') + '</small>'; var n = r1(v / ml); return '<b>' + v + ' ml</b><small>' + bi('= ' + n + ' pack' + (n > 1 ? 's' : ''), '= ' + n + ' पैक') + '</small>'; }
    function row(ic, who, whoHi, v, exEn, exHi, tone) { return '<div class="in-sr ' + (tone || '') + '"><span class="in-si" aria-hidden="true">' + ic + '</span><div><b>' + bi(who, whoHi) + '</b>' + (exEn ? '<small>' + bi(exEn, exHi) + '</small>' : '') + '</div><span class="in-sv">' + v + '</span></div>'; }
    var scale = Math.max(55, withPack * 1.08), w = function (g) { return r1(Math.max(0, g) / scale * 100); };
    var verdictEn, verdictHi, tone;
    if (base >= 50) { tone = 'over'; verdictEn = 'Your usual day is already above the 50 g maximum, before any cold drink.'; verdictHi = 'कोल्ड ड्रिंक से पहले ही आपका दिन 50 g की अधिकतम सीमा से ऊपर है।'; }
    else if (base >= 25) { tone = 'warn'; verdictEn = 'Your usual day already uses up the ideal 25 g. Any sweet drink takes you further over.'; verdictHi = 'आपका दिन पहले ही 25 g की आदर्श सीमा पूरी कर चुका है। कोई भी मीठा पेय इसे और बढ़ाएगा।'; }
    else if (withPack > 50) { tone = 'over'; verdictEn = 'One pack takes your day to ' + fmtG(withPack) + ': above even the 50 g maximum.'; verdictHi = 'एक पैक से आपका दिन ' + fmtG(withPack) + ' पर पहुंचता है: 50 g की अधिकतम सीमा से भी ऊपर।'; }
    else if (withPack > 25) { tone = 'warn'; verdictEn = 'One pack takes your day to ' + fmtG(withPack) + ': over the ideal 25 g, under the 50 g maximum.'; verdictHi = 'एक पैक से आपका दिन ' + fmtG(withPack) + ' पर पहुंचता है: 25 g की आदर्श सीमा से ऊपर, 50 g से नीचे।'; }
    else { tone = 'ok'; verdictEn = 'One pack keeps your day at ' + fmtG(withPack) + ', inside the ideal 25 g.'; verdictHi = 'एक पैक के साथ भी आपका दिन ' + fmtG(withPack) + ' पर है, 25 g की आदर्श सीमा के अंदर।'; }
    var h = '<div class="in-safe">' +
      '<div class="in-day"><div class="in-dh"><b>' + bi('Your usual day', 'आपका रोज़ का खाना') + '</b><button type="button" class="in-mix" id="inDayReset">' + bi('Reset', 'रीसेट') + '</button></div>' + rows +
      '<p class="in-dnote">' + bi('Rice, chapati, dal and sabji have almost no <b>free sugar</b>: their carbs are starch, which WHO does not count in the sugar limit. The sugar you stir into tea and milk does count.', 'चावल, चपाती, दाल और सब्ज़ी में लगभग कोई <b>फ्री शुगर</b> नहीं होती: इनके कार्ब स्टार्च हैं, जिन्हें WHO चीनी की सीमा में नहीं गिनता। चाय और दूध में डाली चीनी गिनी जाती है।') + '</p></div>' +
      '<div class="in-res">' +
      '<div class="in-stack"><div class="in-sbar2"><i class="b" style="width:' + w(base) + '%"></i><i class="d" style="width:' + w(packG) + '%"></i>' +
      '<em style="left:' + w(25) + '%"><span>' + bi('25 g ideal', '25 g आदर्श') + '</span></em><em style="left:' + w(50) + '%"><span>' + bi('50 g max', '50 g अधिकतम') + '</span></em></div>' +
      '<div class="in-key"><span><i class="b"></i>' + bi('Your day: ' + fmtG(base), 'आपका दिन: ' + fmtG(base)) + '</span><span><i class="d"></i>' + bi('+ one ' + ml + ' ml ' + p.name[0] + ': ' + fmtG(packG), '+ एक ' + ml + ' ml ' + p.name[1] + ': ' + fmtG(packG)) + '</span></div></div>' +
      '<p class="in-verdict ' + tone + '">' + bi(verdictEn, verdictHi) + '</p>' +
      '<p class="in-s2">' + bi('How much ' + p.name[0] + ' still fits in your day:', 'आपके दिन में अभी कितना ' + p.name[1] + ' बचता है:') + '</p>' +
      row('🧑', 'Adults, ideal', 'बड़े, आदर्श', fmt(leftI), Math.max(0, r1(leftI)) + ' g of the 25 g left', '25 g में से ' + Math.max(0, r1(leftI)) + ' g बचा', 'ok') +
      row('⚠️', 'Adults, upper limit', 'बड़े, अधिकतम सीमा', fmt(leftM), Math.max(0, r1(leftM)) + ' g of the 50 g left', '50 g में से ' + Math.max(0, r1(leftM)) + ' g बचा', 'warn') +
      row('🧒', 'Children 2 to 18', 'बच्चे 2 से 18 साल', fmt(leftI), 'Same 25 g limit; better only as a rare treat', 'वही 25 g सीमा; कभी-कभार ही बेहतर', 'warn') +
      row('👶', 'Under 2 years', '2 साल से छोटे', '<b class="no">' + bi('None', 'बिल्कुल नहीं') + '</b>', 'No added sugar or sweet drinks at all', 'कोई चीनी या मीठा पेय नहीं', 'over');
    if (caff) {
      var cPack = caff * ml / 100;
      h += row('☕', 'Caffeine', 'कैफ़ीन', '<b>' + r1(cPack) + ' mg</b><small>' + bi('in this pack', 'इस पैक में') + '</small>', 'Your tea already has ~' + teaCaff + ' mg of the 400 mg adult limit; for a 30 kg child the limit is 75 mg', 'आपकी चाय में पहले से ~' + teaCaff + ' mg है, बड़ों की सीमा 400 mg; 30 kg के बच्चे के लिए सीमा 75 mg', cPack > 75 ? 'warn' : 'ok');
    }
    var dayK = baseK + packK;
    h += '<div class="in-syr">' + bi('<b>Calories:</b> your usual day ≈ ' + Math.round(baseK).toLocaleString('en-IN') + ' kcal. One pack adds ' + Math.round(packK) + ' kcal (' + Math.round(packK / dayK * 100) + '% of the day) with no protein, fibre or vitamins.', '<b>कैलोरी:</b> आपका रोज़ का खाना ≈ ' + Math.round(baseK).toLocaleString('en-IN') + ' kcal। एक पैक ' + Math.round(packK) + ' kcal (दिन का ' + Math.round(packK / dayK * 100) + '%) जोड़ता है, बिना प्रोटीन, फाइबर या विटामिन के।') +
      '<br>' + bi('<b>One pack every day for a year</b> = ' + r1(packG * 365 / 1000) + ' kg of sugar, enough for about ' + r1(packK * 365 / 7700) + ' kg of body fat if not burned off.', '<b>साल भर रोज़ एक पैक</b> = ' + r1(packG * 365 / 1000) + ' kg चीनी, जो न जलाने पर लगभग ' + r1(packK * 365 / 7700) + ' kg चर्बी बन सकती है।') + '</div>' +
      '<p class="in-snote">' + bi('Safe habit: keep sweet drinks for now and then, not daily. Cutting one teaspoon from each cup of tea and milk frees 8 g a day. Better everyday drinks: water, plain nimbu pani, chaas, coconut water.', 'सही आदत: मीठे पेय कभी-कभार, रोज़ नहीं। चाय और दूध के हर कप से एक चम्मच चीनी कम करने से रोज़ 8 g बचते हैं। रोज़ के लिए बेहतर: पानी, बिना चीनी का नींबू पानी, छाछ, नारियल पानी।') + '</p></div></div>';
    return h;
  }
  function paint(again) {
    var p = P[st.p], ml = st.ml[st.p], f = ml / 100;
    document.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.p === st.p); });
    $('.in-packs').innerHTML = p.packs.map(function (m) { return '<button type="button" data-ml="' + m + '" aria-pressed="' + (m === ml) + '">' + m + ' ml</button>'; }).join('');
    $('#inA').innerHTML = bottle('inA', p, false); $('#inB').innerHTML = bottle('inB', p, true);
    $('#inA .in-mlt').textContent = ml + ' ml';
    var sug = p.sugar * f, add = p.added * f, tsp = add / 4, kcal = p.kcal * f, walk = Math.round(kcal / 4.5);
    var who = Math.round(add / 25 * 100);
    $('#inKpis').innerHTML =
      '<div class="in-k sug"><b>' + r1(tsp) + '</b><span>' + bi('teaspoons of added sugar', 'चम्मच ऊपर से मिली चीनी') + '</span><i class="in-tsp">' + new Array(Math.min(30, Math.round(tsp)) + 1).join('<em></em>') + '</i></div>' +
      '<div class="in-k"><b>' + who + '%</b><span>' + bi('of the WHO daily ideal (25 g)', 'WHO की रोज़ की आदर्श सीमा (25 g) का') + '</span></div>' +
      '<div class="in-k"><b>' + Math.round(kcal) + '</b><span>' + bi('kcal, about ' + walk + ' min of brisk walking', 'kcal, लगभग ' + walk + ' मिनट तेज़ चलना') + '</span></div>' +
      '<div class="in-k"><b>' + fmtG(sug) + '</b><span>' + bi('total sugar in the pack', 'पैक में कुल चीनी') + '</span></div>';
    $('#inLabel').innerHTML = bi(p.label, p.labelHi);
    $('#inSafe').innerHTML = safeHtml(p, ml);
    var tiny = p.ing.filter(function (x) { return !x.bulk && !x.gas; }).reduce(function (a, x) { return a + x.g; }, 0) * f;
    $('#inList').innerHTML = p.ing.map(function (x) {
      var amt = x.g * f, show = x.k === 'water' ? Math.round(amt) + ' ml' : (x.est ? '~' : '') + fmtG(amt), extra = '';
      if (x.k === 'sugar') extra = bi(r1(amt / 4) + ' tsp', r1(amt / 4) + ' चम्मच');
      if (x.k === 'caff') extra = bi('a cup of chai has ~40 mg', 'एक कप चाय में ~40 mg');
      if (x.k === 'pulp' && x.n[0] === 'Mango pulp') { var mg = amt / 120, me = mg < .35 ? 'a quarter of a small mango' : mg < .75 ? 'half a small mango' : r1(mg) + ' small mango' + (mg >= 1.5 ? 'es' : ''), mh = mg < .35 ? 'एक छोटे आम का चौथाई' : mg < .75 ? 'आधा छोटा आम' : r1(mg) + ' छोटे आम'; extra = bi('≈ ' + me, '≈ ' + mh); }
      return '<div class="in-row"><i style="background:' + x.c + '"></i><div><b>' + bi(x.n[0], x.n[1]) + '</b><small>' + bi(x.w[0], x.w[1]) + '</small></div><span><b>' + show + '</b>' + (extra ? '<small>' + extra + '</small>' : '') + '</span></div>';
    }).join('') + (function () {
      var fr = p.ing.some(function (x) { return x.k === 'pulp'; }), en = ['water', 'sugar'].concat(fr ? ['fruit'] : [], p.look.fizz ? ['gas'] : []), hi = ['पानी', 'चीनी'].concat(fr ? ['फल'] : [], p.look.fizz ? ['गैस'] : []);
      function join(a, w) { return a.slice(0, -1).join(', ') + ' ' + w + ' ' + a[a.length - 1]; }
      return '<p class="in-tiny">' + bi('Everything except ' + join(en, 'and') + ' together weighs only about ' + fmtG(tiny) + ', under a quarter teaspoon.', join(hi, 'और') + ' को छोड़कर बाकी सब मिलकर सिर्फ़ लगभग ' + fmtG(tiny) + ' है, चौथाई चम्मच से भी कम।') + '</p>';
    })();
    anim.u = 0; st.sep = 1; tween();
  }

  function init() { render(); var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawLayers, 120); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
