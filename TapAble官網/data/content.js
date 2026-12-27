/* 此檔可公開讀取。只放已獲公開授權的內容或空欄位，不能存放受訪者原始資料。 */
window.TapAbleData = {
  config: {
    showPlaceholders: false, enableImpact: true, enableStories: true,
    enablePartners: false, enableBusinessForm: false, enableAnalytics: false,
    businessFormUrl: null, orderingDemoUrl: null,
    line: 'https://line.me/R/ti/p/@884qyjsz',
    instagram: 'https://www.instagram.com/tapable_?bqrl=cHBvMWltZGFoMnI0',
    youtube: 'https://www.youtube.com/watch?v=2scmBUHF5O8'
  },
  impact: [
    { id:'participants', label:'視障使用者參與人數', unit:'位' },
    { id:'sessions', label:'累積訪談與測試次數', unit:'次' },
    { id:'records', label:'已建檔機台或操作流程數', unit:null },
    { id:'independent', label:'獨立操作完成率', unit:'%' }
  ].map(metric => ({
    ...metric, value:null, asOf:null, sampleSize:null, venue:null,
    methodology:null, source:null, verified:false, published:false
  })),
  futureMeasures: ['任務完成率','獨立操作完成率','操作時間','錯誤率','求助頻率','SUS','滿意度','部署時間'],
  stories: ['story-01','story-02','story-03'].map(id => ({
    id, quote:null, displayName:null, background:null, scenario:null,
    interviewDate:null, challenge:null, improvement:null, audio:null, transcript:null,
    image:null, imageAlt:null, consent:{text:false,audio:false,image:false,transcript:false},
    verified:false, published:false
  })),
  partners: ['場域合作','使用者研究','技術合作','創業支持','國際夥伴','媒體報導'].map((category,i) => ({
    id:'partner-0'+(i+1), category, name:null, nameEn:null, logo:null, website:null,
    description:null, approved:false, logoApproved:false, published:false
  })),
  // m01 至 m08 對應網頁成員的 data-member。只加入本人同意公開的檔案。
  portraits: Object.fromEntries(['m01','m02','m03','m04','m05','m06','m07','m08'].map(id =>
    [id, {file:null, approved:false}])),
  states: {
    live:'已正式導入', pilot:'試辦驗證中', prototype:'原型體驗',
    simulation:'模擬體驗', planned:'未來規劃', review:'待評估', security:'待安全及合規評估'
  },
  applications: [
    {icon:'campus',name:'智慧校園',status:'prototype',body:'在校園列印成績單時，依提示選擇語言、找到按鈕，最後確認文件和收據出口。證明文件申請仍在規劃。'},
    {icon:'food',name:'餐飲點餐',status:'simulation',body:'在模擬點餐頁選擇餐點、核對品項與付款選項。尚未串接店家，不會送出訂單或扣款。'},
    {icon:'health',name:'醫療服務',status:'planned',body:'規劃為門診自助報到提供科別選擇、確認畫面與取單位置的提示，需先與院方核對流程及隱私需求。'},
    {icon:'city',name:'公共自助設備',status:'planned',body:'規劃為服務中心的自助申辦機說明如何找到申請項目、確認步驟，並找到取件或取號位置。'},
    {icon:'train',name:'交通運輸',status:'planned',body:'規劃在售票機上逐步說明如何選擇車站、確認票種，以及到哪裡取票。'},
    {icon:'finance',name:'金融服務',status:'security',body:'研究金融自助設備的無障礙需求，須先評估操作安全、個人隱私和合規要求。未提供交易服務。'}
  ],
  // 使用穩定的 data-award 屬性與下列代碼配對。
  awardExtras: Object.fromEntries(['buildmode','commerce','line-ai','aida','yunus','3s','hsinchu','polyu','hksec'].map(id=>
    [id,{awardPhoto:null,eventPhoto:null,announcement:null,news:null,summary:null,published:false}])),
  privacyQuestion:{question:'TapAble 是否會蒐集個人資料？',answer:null,approved:false,published:false},
  // 表單僅是未來外部表單的欄位規格，目前不渲染也不收集資料。
  businessFields: [
    ['name','姓名','text',true],['organization','單位','text',true],['role','職稱','text',false],
    ['email','Email','email',true],['phone','電話','tel',false],['type','合作類型','select',true],
    ['venue','場域類型','select',true],['count','機台數量','number',true],
    ['needs','需求說明','textarea',true],['notice','隱私告知','notice',true],['consent','同意隱私告知','checkbox',true]
  ].map(([id,label,type,required])=>({id,label,type,required}))
};
