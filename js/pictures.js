// Картини для мозаїки. Кожна літера — колір із palette, усі рядки однакової довжини.
const pic = (name, palette, rows) => ({ name, palette, rows: rows.trim().split(/\s+/) });

export const PICTURES = [
  pic('Соняшник', { s: '#8fd3ff', y: '#ffd22e', b: '#7a4a21', g: '#3f9e4a', e: '#a8743f' }, `
    sssssssssss sssyyyyysss ssyybbbyyss syybbbbbyys syybbbbbyys ssyybbbyyss sssyyyyysss
    sssssgsssss sggssgssggs ssgggggggss sssssgsssss eeeeeeeeeee eeeeeeeeeee`),
  pic('Серденько', { w: '#ffe9f1', r: '#ff4f6d', p: '#ff9ac1', v: '#a564e8' }, `
    wwwwwwwwwww wrrrwwwrrrw rrpprwrrrrr rppprrrrrrr rprrrrrrrrr rrrrrrrrrrr wrrrrrrrrrw
    wwrrrrrrrww wwwrrrrrwww wwwwrrrwwww wwwwwrwwwww vvvvvvvvvvv`),
  pic('Покебол', { s: '#b9e6ff', r: '#ef4444', k: '#2d2433', w: '#fdfdfd' }, `
    sssssssssss sssrrrrrsss ssrrrrrrrss srrrrrrrrrs srrrkkkrrrs kkkkwwwkkkk swwwkkkwwws
    swwwwwwwwws sswwwwwwwss ssswwwwwsss sssssssssss`),
  pic('Полуничка', { w: '#fff3da', g: '#3faa55', r: '#f0435a', y: '#ffe066' }, `
    wwwwwgwwwww wwggwgwggww wwwgggggwww wrrrgggrrrw rrryrrrrrrr rrrrrrryrrr rryrrrrrrrr
    wrrrryrrrrw wwrrrrrryww wwwrryrrwww wwwwrrrwwww wwwwwwwwwww`),
  pic('Піплап', { s: '#d8f3ff', b: '#3b82f6', d: '#1d4fa8', w: '#ffffff', y: '#ffb02e', k: '#231a33' }, `
    sssssssssss sssdddddsss ssdddddddss sddwwdwwdds sddwkdkwdds sddwwywwdds sssdyyydsss
    ssbbbwbbbss sbbbwwwbbbs sbsbwwwbsbs sssbbbbbsss sssyysyysss`),
  pic('Мухомор', { s: '#cfeeff', r: '#e8433f', w: '#fff6e8', g: '#58b04f' }, `
    sssssssssss sssrrrrrsss ssrrwwrrrss srrrwwrrwrs srwrrrrrwws rrwwrrwrrrr rrrrrwwrrrr
    sssswwwssss sssswwwssss ssswwwwwsss ssswwwwwsss ggggggggggg ggggggggggg`),
  pic('Кактус', { w: '#ffe7c7', g: '#3e9b57', p: '#ff6fa5', o: '#d9743f' }, `
    wwwwwpwwwww wwwwpppwwww wwwwgggwwww wggwgggwwww wggwgggwggw wggwgggwggw wggggggwggw
    wwggggggggw wwwwgggggww wwwwgggwwww wwoooooooww wwwooooowww wwwooooowww`),
  pic('Кавунчик', { s: '#d9f2ff', r: '#ff4d5e', k: '#2b1d24', w: '#eaffd0', g: '#2f9e44' }, `
    sssssssssss sssssrsssss ssssrrrssss sssrrkrrsss ssrrrrrrrss ssrkrrrkrss srrrrrrrrrs
    srrrkrkrrrs rrrrrrrrrrr wwwwwwwwwww ggggggggggg sssssssssss`),
  pic('Морозиво', { s: '#e8e0ff', p: '#ff8fc0', m: '#9be8c9', y: '#ffe27a', c: '#d99a52', r: '#e8334f' }, `
    sssssrsssss ssssrrrssss sssppppssss ssppppppsss ssppppppsss smmmmmmmmss smmmmmmmmss
    syyyyyyyyss sscccccccss ssscccccsss ssscccccsss sssscccssss sssssccssss`),
  pic('Будиночок', { s: '#a9dcff', r: '#d9534f', y: '#ffe9b0', b: '#7b5235', w: '#5fb8ff', g: '#55a84a' }, `
    sssssssssss sssssrsssss ssssrrrssss sssrrrrrsss ssrrrrrrrss srrrrrrrrrs ssyyyyyyyss
    ssywwyyyyss ssywwybbyss ssyyyybbyss ssyyyybbyss ggggggggggg ggggggggggg`),
  pic('Рибка', { a: '#2f86d6', o: '#ff9838', w: '#fff4e0', k: '#1d1730', s: '#f2d58a' }, `
    aaaaaaaaaaa aaaaaoooaaa aaaaoooooaa oaaoowoooao ooaoowookoo ooooowooooo ooaoowooooa
    oaaoowooooa aaaaoooooaa aaaaaoooaaa aaaaaaaaaaa sssssssssss`),
  pic('Веселка', { s: '#bfe8ff', r: '#ff5a5a', o: '#ffa23e', y: '#ffe14d', g: '#55c26a', b: '#4a8ff0', w: '#ffffff' }, `
    sssssssssss sssrrrrrsss ssrooooorss sroyyyyyors royggggyors oygbbbbbgyo roygbssbgyo
    roygbssbgyo wwwgbssbgww wwwwsssswww wwwssssswww sssssssssss`),
  pic('Ніч', { n: '#232a5c', y: '#ffe680', w: '#ffffff', d: '#14351f', h: '#ffb347' }, `
    nnnnnnnnnnn nwnnnnnnnwn nnnnyyynnnn nnnyyynnnnn nnyyynnnwnn nnyyynnnnnn nnnyyynnnnn
    nnnnyyyynnn nwnnnnnnnnn nnnddnnnnnn nnddddnnddn nddhhdnddhd ddddddddddd`),
  pic('Кекс', { s: '#ffe3ef', r: '#d92f4f', c: '#fff3d6', p: '#c77dff', b: '#a8693b', o: '#e8a35c' }, `
    sssssrsssss ssssrrrssss sssscccssss sssccccccss ssccpcccpss sccccccccss ppppppppppp
    ppcpppppcpp sbobobobobs sbobobobobs ssbobobobss ssbobobobss sssssssssss`),
  pic('Тюльпани', { s: '#e3f6ff', r: '#ff4f6d', y: '#ffc93c', g: '#3f9e4a', v: '#7a5cc2' }, `
    sssssssssss srsrsssysys srrrsssyyys srrrsssyyys ssrsssssyss ssgssrsssgs ssgsrrrssgs
    sggsrrrsggs ssggsrssgss sssgsgsgsss vvvvvvvvvvv svvvvvvvvvs ssvvvvvvvss`),
  pic('Метелик', { s: '#e9ffe0', p: '#b565e8', o: '#ff9f43', y: '#ffe66d', k: '#33223d' }, `
    sssssssssss sssksssksss spppsksppps ppoopkpoopp ppoookooopp ppyopkpoypp sppppkpppps
    sssppkppsss sppookoopps spyopkpoyps sppppspppps sssssssssss`),
  pic('Котик', { s: '#ffe8c9', o: '#f29b45', w: '#fffaf0', k: '#2b1d24', p: '#ff8fab', g: '#6cbf5a' }, `
    sssssssssss sosssssssos soosssssoos sooooooooos sogkooogkos sogkooogkos soooopoooos
    sowwwkwwwos sswwwwwwwss sssooooosss ssoowwwooss ssoowwwooss sssssssssss`),
  pic('Пікачу', { s: '#d6efff', y: '#ffd52e', k: '#231a1f', r: '#f0453f', w: '#ffffff' }, `
    skssssssssk skkssssskks syysssssyys ssyyssyysss sssyyyyysss ssyyyyyyyss syywkyywkys
    syykkyykkys srryykyyrrs srryyyyyrrs ssyyyyyyyss sssyyyyysss sssssssssss`),
  pic('Чармандер', { s: '#dff3ff', o: '#ff8a34', y: '#ffe08a', k: '#231a1f', r: '#f0362f', w: '#ffffff' }, `
    sssssssssss sssooooosss ssoooooooss sookoookoos sookoookoos sooooooooos sssooooosrs
    ssooyyyoorr sosoyyyosor sssoyyyoooo sssooooosss ssoosssooss sssssssssss`),
  pic('Кит', { s: '#c9ecff', b: '#3d6fd1', w: '#eef6ff', k: '#16112b', a: '#6fd0ff', d: '#1f3f8f' }, `
    sssssssssss sssasasssss ssssassssss sssssasssss ssbbbbbssbs sbbbbbbbsbb bbkbbbbbbbb
    bbbbbbbbbbs wwwwbbbbbss swwwwwwwsss ddddddddddd ddddddddddd ddddddddddd`),
];
