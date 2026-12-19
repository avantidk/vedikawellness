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
    }
  };
  var ORDER = ['coke', 'pepsi', 'thums', 'sprite', 'limca', 'fanta', 'frooti', 'maaza', 'real'];
  var st = { p: 'coke', ml: {}, sep: 1 };
  try { var sv = JSON.parse(localStorage.getItem('vw-inside')); if (sv && P[sv.p]) st.p = sv.p; } catch (e) { }
  ORDER.forEach(function (k) { st.ml[k] = P[k].def; });
  function save() { try { localStorage.setItem('vw-inside', JSON.stringify({ p: st.p })); } catch (e) { } }

  /* ---- bottle drawing (viewBox 0 0 140 320) ---- */
  var BOT = 'M58 24 H82 V44 C82 54 86 60 96 68 C112 80 118 92 118 110 V280 C118 296 108 304 92 304 H48 C32 304 22 296 22 280 V110 C22 92 28 80 44 68 C54 60 58 54 58 44 Z';
  var TOP = 70, BOT_Y = 302; /* drink fills from TOP down to the base */
  function bottle(id, p, clear) {
    var L = p.look, s = '<svg class="in-svg" viewBox="' + (clear ? '-14 0 284' : '0 0 140') + ' 320" role="img" aria-label="' + (clear ? 'Separated ingredients' : 'Bottle as sold') + '">' +
      '<defs><clipPath id="cp' + id + '"><path d="' + BOT + '"/></clipPath>' +
      '<linearGradient id="gl' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="lq' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + L.liquid2 + '"/><stop offset=".5" stop-color="' + L.liquid + '"/><stop offset="1" stop-color="' + L.liquid2 + '"/></linearGradient>' +
      '<pattern id="su' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fdfdfb"/><rect x="1" y="1" width="2" height="2" fill="#e6e2d8"/><rect x="4" y="3.5" width="1.6" height="1.6" fill="#ebe7de"/></pattern></defs>' +
      '<rect x="56" y="6" width="28" height="18" rx="3" fill="' + L.cap + '"/><path d="M56 10h28M56 14h28M56 18h28" stroke="rgba(0,0,0,.18)"/>' +
      '<g clip-path="url(#cp' + id + ')" class="in-fill">';
    if (!clear) {
      s += '<rect x="0" y="' + TOP + '" width="140" height="' + (BOT_Y - TOP + 4) + '" fill="url(#lq' + id + ')"/>';
      if (L.fizz) for (var i = 0; i < 14; i++) s += '<circle class="in-bub" cx="' + (30 + (i * 37) % 80) + '" cy="' + (290 - (i * 53) % 200) + '" r="' + (1 + i % 3 * .6) + '" style="animation-delay:-' + (i * .37) + 's"/>';
      s += '<rect x="20" y="150" width="100" height="70" fill="' + L.label + '"/><rect x="20" y="150" width="100" height="5" fill="rgba(255,255,255,.35)"/><rect x="20" y="215" width="100" height="5" fill="rgba(0,0,0,.15)"/>' +
        '<text x="70" y="191" text-anchor="middle" fill="' + L.labelInk + '" font-family="Poppins,sans-serif" font-weight="700" font-size="' + Math.min(22, Math.round(150 / p.name[0].length)) + '">' + p.name[0] + '</text>' +
        '<text x="70" y="210" text-anchor="middle" fill="' + L.labelInk + '" font-family="Nunito,sans-serif" font-weight="800" font-size="10" class="in-mlt"></text>';
    } else s += '<g class="in-layers"></g>';
    s += '</g><path d="' + BOT + '" fill="url(#gl' + id + ')" stroke="' + (clear ? '#9fb3bf' : 'rgba(0,0,0,.25)') + '" stroke-width="2"/>' + (clear ? '<g class="in-tags"></g>' : '') + '</svg>';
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
      '<figure class="in-fig"><div class="in-b in-clear" id="inB"></div><figcaption>' + bi('What is actually inside', 'असल में अंदर क्या है') + ' <button type="button" class="in-mix" id="inMix"></button></figcaption></figure></div>' +
      '</section>' +
      '<div class="in-cols"><section class="st-card in-kcard"><div class="st-card-h"><h2>' + bi('In this pack', 'इस पैक में') + '</h2></div><div class="in-kpis" id="inKpis"></div></section><section class="st-card in-lcard"><div class="st-card-h"><h2>' + bi('Ingredients, measured', 'सामग्री, नाप के साथ') + '</h2><p>' + bi('Amounts for the pack size you picked. Labels list ingredients from most to least by weight.', 'आपके चुने पैक के हिसाब से मात्रा। लेबल पर सामग्री सबसे ज़्यादा से सबसे कम वज़न के क्रम में लिखी होती है।') + '</p></div><div class="in-list" id="inList"></div></section>' +
      '<section class="st-card in-bcard"><div class="st-card-h"><h2>' + bi('What the label says', 'लेबल पर क्या लिखा है') + '</h2></div><p class="in-label" id="inLabel"></p>' +
      '<div class="in-codes">' + bi('<b>Numbers like 338 or 330</b> are INS codes, the international ID for a food additive. They are allowed in India by FSSAI in set limits.', '<b>338 या 330 जैसे नंबर</b> INS कोड हैं, यानी खाने में मिलाए जाने वाले पदार्थ की अंतरराष्ट्रीय पहचान। FSSAI तय सीमा में इनकी अनुमति देता है।') + '</div>' +
      '<p class="in-src">' + bi('Sugar, energy and caffeine are from the pack\'s per 100 ml nutrition table. Amounts marked ~ are not printed on the label; they are typical values or the legal limit. Recipes change, so check the pack in your hand.', 'चीनी, ऊर्जा और कैफ़ीन पैक की प्रति 100 ml पोषण तालिका से हैं। ~ वाली मात्रा लेबल पर नहीं छपती; ये सामान्य मात्रा या कानूनी सीमा हैं। रेसिपी बदल सकती है, इसलिए अपने हाथ के पैक को देखें।') + '</p></section></div>';
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-p]'); if (t) { st.p = t.dataset.p; save(); paint(true); return; }
      var m = e.target.closest('[data-ml]'); if (m) { st.ml[st.p] = +m.dataset.ml; paint(true); return; }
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
    s += '<rect x="0" y="' + TOP + '" width="140" height="' + (H + 4) + '" fill="' + p.look.liquid + '" opacity="' + (1 - u) * .9 + '"/>';
    L.forEach(function (l) {
      var fill = l.x.k === 'sugar' ? 'url(#suinB)' : l.x.c, op = l.x.k === 'water' ? .55 : 1;
      s += '<rect x="0" y="' + r1(l.y) + '" width="140" height="' + r1(l.h + .6) + '" fill="' + fill + '" opacity="' + r1(op * u * 100) / 100 + '"/>';
      if (l.thin) s += '<path d="M0 ' + r1(l.y) + ' H140" stroke="rgba(255,255,255,.7)" stroke-width=".4" opacity="' + u + '"/>';
      else if (l.x.k !== 'water') s += '<path d="M0 ' + r1(l.y) + ' H140" stroke="rgba(0,0,0,.18)" stroke-dasharray="3 3" opacity="' + u + '"/>';
    });
    if (p.look.fizz) for (var i = 0; i < 10; i++) s += '<circle class="in-bub" cx="' + (34 + (i * 29) % 72) + '" cy="' + (TOP + 10 + (i * 41) % 120) + '" r="1.6" style="animation-delay:-' + (i * .5) + 's" opacity="' + u + '"/>';
    /* labels inside the layers that are tall enough */
    L.forEach(function (l) {
      if (l.thin || l.h < 15) return; var amt = l.x.g * ml / 100;
      s += '<g opacity="' + u + '"><text x="70" y="' + r1(l.y + l.h / 2 + 1) + '" text-anchor="middle" class="in-lt">' + (l.x.k === 'water' ? Math.round(amt) + ' ml' : fmtG(amt)) + '</text>' +
        '<text x="70" y="' + r1(l.y + l.h / 2 + 12) + '" text-anchor="middle" class="in-ls">' + l.x.n[0].toLowerCase() + ' · ' + pct(l.x) + '</text></g>';
    });
    g.innerHTML = s;
    /* thin layers: a leader line from each band out to a small label, fanned out so the labels never overlap */
    var tags = $('#inB .in-tags'), thin = L.filter(function (l) { return l.thin; }), t = '';
    if (tags) {
      var groups = [];
      thin.forEach(function (l) { var last = groups[groups.length - 1]; if (last && Math.abs(last[last.length - 1].y - l.y) < 3) last.push(l); else groups.push([l]); });
      groups.forEach(function (gr) {
        gr.sort(function (a, b) { return a.y - b.y; });
        var mid = gr.reduce(function (a, l) { return a + l.y + l.h / 2; }, 0) / gr.length, GAP = 11;
        gr.forEach(function (l, i) {
          var ly = l.y + l.h / 2, ty = Math.min(BOT_Y - 4, mid + (i - (gr.length - 1) / 2) * GAP), amt = l.x.g * ml / 100;
          var nm = l.x.s || l.x.n[0].replace(/\s*\(.*\)/, ''), am = (l.x.est ? '~' : '') + fmtG(amt);
          t += '<path d="M112 ' + r1(ly) + ' H124 L134 ' + r1(ty) + ' H138" fill="none" stroke="#7b8f9b" stroke-width=".6"/><circle cx="112" cy="' + r1(ly) + '" r="1.3" fill="' + l.x.c + '" stroke="#55687a" stroke-width=".4"/>' +
            '<text x="141" y="' + r1(ty + 2.8) + '" class="in-tg"><tspan class="in-tgn">' + nm + '</tspan> ' + am + '</text>';
        });
      });
      /* a measuring scale down the left side, in ml of this pack */
      t += '<path d="M15 ' + TOP + ' V' + BOT_Y + '" stroke="#8aa0ad" stroke-width=".7"/>';
      [0, .25, .5, .75, 1].forEach(function (f) {
        var yy = BOT_Y - f * (BOT_Y - TOP);
        t += '<path d="M11 ' + r1(yy) + ' H19" stroke="#8aa0ad" stroke-width=".7"/><text x="10" y="' + r1(yy + 2.4) + '" text-anchor="end" class="in-sc">' + Math.round(ml * f) + '</text>';
      });
      t += '<text x="10" y="' + (TOP - 7) + '" text-anchor="end" class="in-sc">ml</text>';
      tags.setAttribute('opacity', u); tags.innerHTML = t;
    }
  }
  function tween() {
    cancelAnimationFrame(anim.raf); var a = anim.u, b = st.sep, t0 = performance.now();
    $('#inMix').innerHTML = st.sep ? bi('Mix it back', 'फिर से मिलाएं') : bi('Separate it', 'अलग करें');
    (function step(t) { var k = Math.min(1, (t - t0) / 900), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; anim.u = a + (b - a) * e; drawLayers(); if (k < 1) anim.raf = requestAnimationFrame(step); })(t0);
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

  function init() { render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
