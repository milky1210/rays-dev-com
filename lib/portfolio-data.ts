export const categories = [
  {id:'videos',label:'動画',english:'VIDEOS',eyebrow:'01 / MOVING IDEAS',title:['好奇心を、','映像に。'],description:'数学のふしぎも、身近な「なんで？」も。\n見て、考えて、ちょっと誰かに話したくなる動画。',mascot:'/assets/portal/rays-filmmaker.webp',alt:'ビデオカメラで撮影するRAYS',caption:'REC. / A LITTLE CURIOSITY'},
  {id:'apps',label:'アプリ',english:'APPS',eyebrow:'02 / PLAYABLE IDEAS',title:['ひらめきを、','遊べるかたちに。'],description:'ゲームも、数学も、小さな実験も。\nブラウザを開けば、すぐに触って遊べる作品たち。',mascot:'/assets/portal/rays-developer.webp',alt:'ノートパソコンでアプリを開発するRAYS',caption:'BUILD. / TRY SOMETHING NEW'},
  {id:'novels',label:'小説',english:'NOVELS',eyebrow:'03 / STORIES & POSSIBILITIES',title:['もしも、の先に','物語を。'],description:'ルールのある世界で、人はどう選ぶのか。\n選択と駆け引きの、その先を描く物語。',mascot:'/assets/portal/rays-writer.webp',alt:'ノートにペンで小説を書くRAYS',caption:'WRITE. / ONE MORE PAGE'},
] as const;

export type CategoryId=typeof categories[number]['id'];

export const apps=[
  {id:'fourier',title:'フーリエ早押し',label:'DRAWING × MATH',description:'落書きが少しずつ現れる、早押しお絵描きゲーム。フーリエ変換で、見慣れた線がクイズになる。',href:'https://fourier.rays-dev.com/',image:'/assets/apps/fourier.svg',imageAlt:'円と軌跡で描くフーリエ早押しの作品ビジュアル',tags:['数学','お絵描き','みんなで遊ぶ']},
  {id:'shadow',title:'影将棋',label:'STRATEGY GAME',description:'相手の駒が見えない二人対戦将棋。読みと推理を頼りに、盤面の影を追いかけよう。',href:'https://shadow-shogi.rays-dev.com',image:'/assets/apps/shadow-shogi.jpg',imageAlt:'影将棋の公式作品画像',tags:['対戦ゲーム','推理']},
  {id:'fire',title:'FIRE / VIEW',label:'PIXEL SIMULATION',description:'ノイズでゆらぐ、ピクセルの焚き火。ぼーっと眺めて、少し触って遊ぶ小さなシミュレーション。',href:'https://fire-view.rays-dev.com',image:'/assets/apps/fire-view.webp',imageAlt:'FIRE VIEWのピクセルアートの焚き火',tags:['シミュレーション','ピクセルアート']},
  {id:'cheaper',title:'どっちが安い？',label:'QUICK MATH',description:'1個あたりの値段をすばやく比較。買い物の暗算力を試す、10問のタイムアタック。',href:'/apps/select-cheaper/',image:'/assets/apps/select-cheaper.svg',imageAlt:'二つの価格を比べる「どっちが安い？」の作品ビジュアル',tags:['クイズ','暗算']},
  {id:'logcal',title:'ログ算道場',label:'LEARN WITH RAYS',description:'大きな数を、小さくつかむ。RAYSと一緒に、対数で考える感覚を身につけよう。',href:'/learn/logcal/',image:'/assets/apps/logcal.svg',imageAlt:'1000の常用対数が3になるログ算道場の作品ビジュアル',tags:['学習','数学','7コース']},
] as const;
