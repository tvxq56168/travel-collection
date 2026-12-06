import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowRight, ArrowUpRight, CalendarDays, Camera, Check,
  CheckCircle2, CheckSquare, ChevronDown, ChevronRight, Clock3, Compass,
  Copy, CreditCard, Download, ExternalLink, House, Luggage, MapPin, MapPinned,
  Navigation, Plane, Plus, Search, ShieldCheck, ShoppingBag, Store, TrainFront,
  Utensils, X,
} from 'lucide-react';
import { NavLink, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { isSupabaseConfigured } from './lib/supabase';
import { storeAudit, gradeText, type Grade, type AuditItem } from './data/storeAudit';

type Category = 'food' | 'shopping' | 'service';
type MenuItem = { ko?: string; name: string; price: string; section?: string; description?: string };
type Place = {
  id: string; area: string; category: Category; name: string; ko: string;
  description: string; mustOrder?: string; mustOrderKo?: string; note?: string; address?: string;
  hours?: string; menu?: MenuItem[]; menuSource?: string; menuUpdated?: string; priceNote?: string;
  itineraryImage?: string; storeImage?: string; image?: string; storage?: string; taxRefund?: string;
};

const placeRecords: Place[] = [
  {id:'off-pharmacy',area:'弘大',category:'shopping',name:'OFF Pharmacy 弘大倉儲型藥局',ko:'오프약국',itineraryImage:'https://ecimg.cafe24img.com/pg130b35333819004/differndeeper/web/upload/category/editor/2026/09/02/3e8022cd1048b0359ed1e5b78380e90a.jpg',storeImage:'https://ecimg.cafe24img.com/pg130b35333819004/differndeeper/web/upload/category/editor/2026/09/02/3e8022cd1048b0359ed1e5b78380e90a.jpg',description:'倉儲型藥局，販售外用藥膏、保健食品、眼藥水及皮膚修護產品。據使用者提供的貼文有中文服務。弘大入口站 9 號出口，往 POP MART 方向後右轉進巷。電話：02-336-8661。',priceNote:'藥品、保健食品及保養品依品項標價；不同品牌與規格價格不同。',mustOrder:'感冒藥、痠痛貼布、外用藥膏、皮膚修護保養品',mustOrderKo:'감기약 · 파스 · 연고 · 피부 진정 케어',address:'서울특별시 마포구 와우산로23길 41 1층 101호',hours:'每日 10:00–22:30（含週末；臨時休息依店家公告）',note:'官方店家列表照片，來源縮圖解析度較低',taxRefund:'使用者曾親自到訪並確認可退稅；適用商品、最低消費及辦理方式以現場為準。'},

{"id":"ace-mart-sinchon","itineraryImage":"/images/ace-mart-user.jpg","storeImage":"/images/ace-mart-user.jpg","area":"新村","category":"shopping","name":"ACE Mart 新村","ko":"에이스마트","description":"水果、生鮮蔬菜採買。新村站 8 號出口約 218 公尺（依提供的貼文）。貼文草莓曾售 ₩2,980／盒，實際價格依當日標價。","address":"서울 마포구 신촌로16길 24","hours":"地圖商家資料標示每日 24 小時；尚未找到店家官方營業時間公告，實際營業狀況請以現場為準。","note":"水果・草莓；營業時間未經店家官方確認"},
{"id":"daiso-sinchon","itineraryImage":"https://tong.visitkorea.or.kr/cms/resource/33/4018433_image2_1.jpg","storeImage":"https://tong.visitkorea.or.kr/cms/resource/33/4018433_image2_1.jpg","area":"新村","category":"shopping","name":"DAISO 新村本店","ko":"다이소 신촌본점","description":"生活用品、美妝小物、旅行用品。依截圖暫列新村本店。","address":"서울 마포구 신촌로 90","hours":"公開資料有 10:00–22:00 與 11:00–22:00 兩種紀錄，開門時間待確認"},

{"id":"hoonhoon-hotteok","itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/750_750_20260308100914_photo1_f43744adbe5c.webp","storeImage":"https://stat.ameba.jp/user_images/20250509/21/my-history2024/48/76/j/o1080081015590639208.jpg","name":"勳勳糖餅","ko":"훈훈호떡","description":"現炸韓式糖餅，推薦鹹甜起司粉口味。","mustOrder":"起司粉糖餅、玉米糖餅","address":"서울 마포구 포은로6길 25 지하1층","hours":"週二至週日 11:00–20:30；週一休息","menu":[{"ko":"옥수수호떡","name":"玉米糖餅","price":"₩1,500"},{"ko":"오레오호떡","name":"OREO 糖餅","price":"₩2,000"},{"ko":"견과류호떡","name":"堅果糖餅","price":"₩2,000"}],"menuSource":"https://eatrank.co.kr/매장/훈훈호떡","menuUpdated":"2026/10/25 登錄資料","area":"望遠市場","category":"food"},
{"id":"make-better-things","name":"Make Better Things 蛋塔","ko":"메이크베러띵스","description":"蛋塔專賣店，有原味、玉米及季節限定口味。","mustOrder":"原味蛋塔、玉米蛋塔","itineraryImage":"/images/make-better-things-tart.jpg","storeImage":"/images/make-better-things-store.jpg","address":"서울 마포구 월드컵로17길 37 1층","hours":"週二至週五 12:00–20:00；週六日 12:00–19:00；週一休息","menu":[{"ko":"오리지널 에그타르트","name":"原味蛋塔","price":"₩4,000"},{"ko":"옥수수 에그타르트","name":"玉米蛋塔","price":"₩4,500"},{"ko":"초코 에그타르트","name":"巧克力蛋塔","price":"₩4,500"}],"menuSource":"https://www.diningcode.com/profile.php?rid=f2jVYd96rxOp","menuUpdated":"公開店家資料","area":"望遠市場","category":"food"},
{"id":"wooyirak","itineraryImage":"https://hmstory.net/wp-content/uploads/2025/10/uirak-10-1024x768.jpg","storeImage":"https://hmstory.net/wp-content/uploads/2025/10/uirak-02-1024x768.jpg","name":"雨耳樂 望遠總店","ko":"우이락 망원본점","description":"大支青辣椒包肉餡後油炸，另有調味口味。","mustOrder":"原味炸辣椒、調味炸辣椒","address":"서울 마포구 포은로8길 22","hours":"每日 11:00–22:00；最後點餐 21:00","menu":[{"ko":"고추튀김","name":"原味炸辣椒","price":"₩12,000"},{"ko":"모짜렐라 치즈 고추튀김","name":"莫札瑞拉起司炸辣椒","price":"₩13,000"}],"menuSource":"https://eatrank.co.kr/매장/우이락-망원본점","menuUpdated":"公開菜單參考","area":"望遠市場","category":"food"},
{"id":"oksudang","itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/20260210081356606_photo_c827c35316ad.webp","storeImage":"https://d12zq4w4guyljn.cloudfront.net/20260210081356123_photo_c827c35316ad.webp","name":"玉粹堂","ko":"옥수당 망원시장점","description":"韓式麻花與可樂餅。","mustOrder":"大蔥麻花、辣炒雜菜可樂餅","address":"서울 마포구 월드컵로13길 63","hours":"公開資料顯示 09:00–22:00，休息日待確認","menu":[{"ko":"대파꽈배기","name":"大蔥麻花","price":"₩1,900"},{"ko":"찹쌀꽈배기","name":"糯米麻花","price":"₩1,000"},{"ko":"잡채고로케","name":"辣炒雜菜可樂餅","price":"₩3,500"}],"menuSource":"https://www.diningcode.com/profile.php?rid=0b9L0YPrP1EY","menuUpdated":"公開食記參考","area":"望遠市場","category":"food"},
{"id":"songine","itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/750_750_20250311011550338_photo_7bd001765a80.webp","storeImage":"https://media.tel-co.net/uploads/mosa_Ti_QKFO_151948b64b.jpeg","name":"宋家小吃","ko":"송이네","description":"韓式辣炒年糕、炸物及迷你紫菜飯捲。","note":"12/22 星期二公休","mustOrder":"辣炒年糕、綜合炸物、迷你紫菜飯捲","address":"서울 마포구 포은로8길 21","hours":"11:00–20:00；每週二公休","menu":[{"ko":"떡볶이","name":"辣炒年糕","price":"₩5,000"},{"ko":"모듬튀김 5개","name":"綜合炸物 5 個","price":"₩5,000"},{"ko":"꼬마김밥 4줄","name":"迷你紫菜飯捲 4 個","price":"₩3,500"}],"menuSource":"https://www.diningcode.com/profile.php?rid=8oNhmRu9VcS5","menuUpdated":"公開菜單參考","area":"望遠市場","category":"food"},
{"id":"mangwon-tteokgalbi","itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/20260709122600_photo1_b5e2d48e2784.webp","storeImage":"https://d12zq4w4guyljn.cloudfront.net/20260709122600_photo5_b5e2d48e2784.webp","name":"望遠烤肉餅","ko":"망원떡갈비","description":"現烤韓式肉餅；肉類成分以店家說明為準。","mustOrder":"現烤 떡갈비","hours":"公開食記顯示 10:00–20:00，週三休息；另有 09:30 開門資料","menu":[{"ko":"떡갈비 2개","name":"肉餅 2 個","price":"₩7,000"},{"ko":"떡갈비 4개","name":"肉餅 4 個","price":"₩12,000"}],"menuSource":"https://www.diningcode.com/profile.php?rid=iO25a4qZBq6v","menuUpdated":"使用者提供照片及 2026 年食記","area":"望遠市場","category":"food"},

  {id:'moneybox-yeonnam',area:'弘大',category:'service',name:'MONEY BOX 延南洞店',ko:'머니박스 연남동지점',itineraryImage:'https://dw42ybivffkam.cloudfront.net/s3-kowork-posting-images/1b2b5830-6483-47a8-b91e-775500f9ec1c.jpeg?format=auto&quality=100&width=640',storeImage:'https://dw42ybivffkam.cloudfront.net/s3-kowork-posting-images/1b2b5830-6483-47a8-b91e-775500f9ec1c.jpeg?format=auto&quality=100&width=640',note:'韓幣換匯・行李寄存資訊',description:'弘大入口站附近的 MONEY BOX 換匯分店，可兌換韓幣並寄放行李。',priceNote:'匯率即時變動；行李寄存每件 4 小時 ₩5,000（以現場公告為準）。',mustOrder:'外幣換匯、行李寄存',mustOrderKo:'환전 · 짐 보관',address:'서울특별시 마포구 월드컵북로2길 93',hours:'每日 09:00–21:00',storage:'每件行李 4 小時 ₩5,000。'},

  {id:'gim-suk',area:'弘大',category:'food',name:'金熟成',ko:'김숙성 홍대점',itineraryImage:'https://www.hongdae-restaurant.kr/food/aged-cuts-platter.webp?dpl=dpl_LU8kJVP651kDkobcsYnTFXgGhRdT',storeImage:'https://www.hongdae-restaurant.kr/food/aged-cuts-platter.webp?dpl=dpl_LU8kJVP651kDkobcsYnTFXgGhRdT',description:'480 小時交叉熟成豬肉，搭配水芹菜與熟成泡菜。',mustOrder:'熟成五花肉、特選豬頸肉',mustOrderKo:'김숙성 삼겹 · 김숙성 특목살',address:'서울특별시 마포구 홍익로3길 32, 1층 일부호',hours:'每日 12:00–翌日 02:00（NAVER Place；七日皆列營業時間）',menu:[{section:"김숙성 세트 메뉴",ko:"김숙성 스페셜1",name:"金熟成套餐 1（2cm 厚切豬頸肉 2 人份＋限定熟成肉 250g＋꼬들살 250g）｜代表品項",price:"₩79,000"},{section:"김숙성 세트 메뉴",ko:"김숙성 스페셜2",name:"金熟成套餐 2（2cm 厚切豬頸肉 2 人份＋限定熟成肉 250g 聯名組合）｜代表品項",price:"₩56,000"},{section:"김숙성 세트 메뉴",ko:"名品김숙성 스페셜",name:"名品金熟成套餐（蝦形肋眼 200g＋낙엽살 200g＋特選豬頸肉 320g＋五花肉 160g＋牛胸肉大醬湯＋醬蟹＋玉米起司＋水芹菜）｜代表品項",price:"₩188,000"},{section:"김숙성 한돈 돼지고기",ko:"김숙성 삼겹 (160g)",name:"熟成豬五花肉（160g）｜代表品項",price:"₩17,000"},{section:"김숙성 한돈 돼지고기",ko:"김숙성 특목살 (160g)",name:"熟成特選豬頸肉（160g；需以 2 人份點餐）｜代表品項",price:"₩17,000"},{section:"김숙성 한돈 돼지고기",ko:"김숙성 가브리살 (150g)",name:"熟成豬背脊特殊部位（150g）",price:"₩19,000"},{section:"김숙성 한돈 돼지고기",ko:"김숙성 꼬들살 (150g)",name:"꼬들살（150g；口感Q彈的豬肉特殊部位）",price:"₩19,000"},{section:"김숙성 한우 소고기",ko:"김숙성 한우 ++ 미나리 육회",name:"1++ 韓牛水芹菜生牛肉（新品）",price:"₩21,000"},{section:"김숙성 한우 소고기",ko:"김숙성 새우등심 (130g)",name:"韓牛蝦形肋眼（130g）",price:"₩49,000"},{section:"김숙성 한우 소고기",ko:"김숙성 꽃등심 (130g)",name:"韓牛花肋眼／霜降肋眼（130g）",price:"₩42,000"},{section:"김숙성 한우 소고기",ko:"김숙성 한우 낙엽살",name:"韓牛 낙엽살（嫩肩部位）",price:"₩39,000"},{section:"김숙성 사이드메뉴",ko:"차돌 된장찌개",name:"牛胸肉大醬湯（白飯另計）｜代表品項",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"한돈 김치찌개",name:"韓豬泡菜鍋",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"오꼬노미 계란찜",name:"大阪燒風韓式蒸蛋｜代表品項",price:"₩9,000"},{section:"김숙성 사이드메뉴",ko:"한우++ 육회 비빔밥",name:"1++ 韓牛生牛肉拌飯（新品）",price:"₩15,000"},{section:"김숙성 사이드메뉴",ko:"양념게장밥",name:"醬蟹醬拌飯｜代表品項",price:"₩9,000"},{section:"김숙성 사이드메뉴",ko:"돌판 치즈불닭게티",name:"石板起司辣雞炸醬炒麵（新品）",price:"₩8,000"},{section:"김숙성 사이드메뉴",ko:"돌판 치즈볶음밥",name:"石板起司炒飯（1人份；加 100% 莫札瑞拉起司另加 ₩3,000）",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"꽃게 라면",name:"螃蟹拉麵",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"들기름 파국수",name:"紫蘇油蔥絲麵",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"미나리 비빔국수",name:"水芹菜辣拌麵",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"냉국수",name:"韓式涼麵",price:"₩7,000"},{section:"김숙성 사이드메뉴",ko:"고소한 콘치즈",name:"香濃玉米起司",price:"₩6,000"},{section:"김숙성 사이드메뉴",ko:"양념게장",name:"韓式醬蟹",price:"₩6,000"},{section:"김숙성 사이드메뉴",ko:"미나리 추가",name:"追加水芹菜",price:"₩4,000"},{section:"김숙성 사이드메뉴",ko:"바닐라 아이스크림",name:"香草冰淇淋",price:"₩3,000"},{section:"김숙성 주류/음료",ko:"메론바나나우유",name:"哈密瓜香蕉牛奶",price:"₩7,000"},{section:"김숙성 주류/음료",ko:"커피바나나우유",name:"咖啡香蕉牛奶",price:"₩7,000"},{section:"김숙성 주류/음료",ko:"위스키 하이볼",name:"威士忌 Highball（波本／伯爵茶口味二選一）",price:"₩9,000"},{section:"김숙성 주류/음료",ko:"애플망고 하이볼",name:"蘋果芒果 Highball",price:"₩10,000"},{section:"김숙성 주류/음료",ko:"수제 과일 막걸리",name:"手作水果米酒（草莓／芒果／藍莓三選一）",price:"₩7,000"}],menuSource:'使用者提供的最新完整韓文菜單',menuUpdated:'2026/12/05 NAVER 地圖已由使用者核實'},
  {id:'donjunam',area:'弘大',category:'food',name:'Donjunam',ko:'돈주는남자 본점',description:'濟州豬肉炭火初烤，主打濟州豬肉各部位、韓牛燒肉及韓式湯飯麵食。',mustOrder:'濟州炭火初烤豬肉拼盤、濟州生五花肉',mustOrderKo:'제주 연탄초벌 근고기 · 제주生오겹살',address:'서울특별시 마포구 잔다리로6길 34-9',hours:'週一至週五 13:00–24:00；週六、週日 12:00–24:00；每日最後點餐 22:50',itineraryImage:'https://a.ksd-i.com/a/2017-11-17/99982-556850.jpg',storeImage:'https://stat.ameba.jp/user_images/20221028/15/asaco-travel/45/10/j/o1200090115194693438.jpg',menu:[{ko:'제주 연탄초벌 근고기 (540g)',name:'濟州炭火初烤豬肉拼盤（540g）',price:'₩57,000'},{ko:'제주生오겹살 (180g)',name:'濟州生五花肉（180g）',price:'₩19,000'},{ko:'제주生목살 (180g)',name:'濟州生豬頸肉（180g）',price:'₩19,000'},{ko:'제주生항정살 (150g)',name:'濟州生豬頸邊肉（150g）',price:'₩19,000'},{ko:'제주生갈매기살 (150g)',name:'濟州生橫隔膜肉（150g）',price:'₩19,000'},{ko:'제주生가브리살 (150g)',name:'濟州生豬肩胛肉（150g）',price:'₩19,000'},{ko:'갈비살 (100g)',name:'牛肋條（100g）',price:'₩29,000'},{ko:'안창살 (100g)',name:'牛橫膈膜肉（100g）',price:'₩39,000'},{ko:'토시살 (100g)',name:'牛嫩肩肉（100g）',price:'₩39,000'},{ko:'치마살 (100g)',name:'牛裙肉（100g）',price:'₩39,000'},{ko:'미나리 육회',name:'水芹菜韓式生牛肉',price:'₩26,000'},{ko:'치즈 불닭볶음면',name:'起司辣雞炒麵',price:'₩9,000'},{ko:'김치볶음밥',name:'韓式泡菜炒飯',price:'₩9,000'},{ko:'양푼大돼지김치찌개',name:'大鍋豬肉泡菜鍋',price:'₩7,000'},{ko:'된장찌개',name:'韓式大醬湯',price:'₩7,000'},{ko:'해장라면',name:'醒酒拉麵',price:'₩5,000'},{ko:'물냉면',name:'韓式水冷麵',price:'₩7,000'},{ko:'비빔냉면',name:'韓式辣拌冷麵',price:'₩7,000'}],menuSource:'使用者提供的完整韓文菜單',menuUpdated:'2026/12/05 NAVER 地圖已由使用者核實'},
  {id:'git-tteul',area:'弘大',category:'food',name:'GIT TTEUL｜깃뜰',ko:'깃뜰 홍대본점',description:'利川豬肉炭火燒烤，店員協助烤肉並介紹各部位；有拼盤與特色小菜。',address:'서울특별시 마포구 서교동 395-20',hours:'每日 12:00–22:40；午休 15:00–16:00；最後點餐 21:40',itineraryImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20250722031240765_photo_b8ac6b5170d7.webp',storeImage:'https://d2v80xjmx68n4w.cloudfront.net/members/portfolios/XQXTL1725949558.jpg?w=500',menu:[{ko:'이천돼지 모듬 (500g)',name:'利川豬肉拼盤（500g）',price:'₩56,000'},{ko:'이천돼지 반모듬 (250g)',name:'利川豬肉半份拼盤（250g）',price:'₩28,000'},{ko:'깃뜰살 (150g)',name:'깃뜰特選豬肉部位（150g）',price:'₩19,000'},{ko:'숨결살 (150g)',name:'숨결特選豬肉部位（150g）',price:'₩19,000'},{ko:'원조집 된장찌개',name:'招牌韓式大醬湯',price:'₩9,000'},{ko:'숭덩 고추장찌개',name:'辣椒醬燉湯',price:'₩10,000'},{ko:'계란찜',name:'韓式蒸蛋',price:'₩6,000'},{ko:'이천 쌀밥',name:'利川米白飯',price:'₩2,000'}],menuSource:'https://www.hongdae-koreanbbq.com/ko/faq',menuUpdated:'2026/12/05 NAVER 地圖已由使用者核實'},
  {id:'bongsan',area:'弘大',category:'food',name:'鳳山精肉',ko:'봉산정육 홍대본점',itineraryImage:'https://ak-d.tripcdn.com/images/1mi4c224x97zkfqto6B32.jpg?proc=source%2Ftrip',storeImage:'https://ak-d.tripcdn.com/images/1mi4c224x97zkfqto6B32.jpg?proc=source%2Ftrip',description:'1++ 韓牛與高品質豬肉，主打肉品燒烤。',address:'서울특별시 마포구 양화로16길 30, 1층',hours:'每日 12:00–23:00；最後點餐 22:20；全年無休（名節及所有公休日營業）',menu:[{ko:'껍데기 삼겹살 (150g)',name:'帶皮五花肉（150g）',price:'₩17,000'},{ko:'특상 한우 우설 (100g)',name:'特上韓牛牛舌（100g）',price:'₩41,000'},{ko:'특상 돼지목살 (150g)',name:'特上豬頸肉（150g）',price:'₩17,000'},{ko:'흑돼지 양념갈비 (250g)',name:'黑豬調味排骨（250g）',price:'₩21,000'},{ko:'한우 등심 (100g)',name:'韓牛沙朗（100g）',price:'₩38,000'},{ko:'들기름 고사리 비빔밥',name:'紫蘇油蕨菜拌飯',price:'₩10,000'}],menuSource:'https://eatrank.co.kr/매장/봉산정육-홍대본점',menuUpdated:'2026/12/05 NAVER 地圖已由使用者核實'},
  {id:'hansabal',area:'弘大',category:'food',name:'一沙鉢居酒屋',ko:'한사발포차 홍대점',itineraryImage:'/images/hansabal-user.jpg',storeImage:'/images/hansabal-user.jpg',description:'韓式居酒屋，主打多人分享的鍋物與下酒菜。',address:'서울특별시 마포구 와우산로 76, 1층',hours:'週日–週四 17:00–翌日 02:00；週五、週六 17:00–翌日 04:00；法定公休日之前一日營業至翌日 04:00',menu:[{ko:'곱도리탕',name:'雞肉牛腸鍋',price:'₩37,900'},{ko:'닭볶음탕',name:'韓式辣燉雞',price:'₩33,000'},{ko:'로제닭볶음탕',name:'玫瑰奶油辣燉雞',price:'₩39,000'},{ko:'순살떡도리탕',name:'去骨雞肉年糕鍋',price:'₩29,000'},{ko:'계란달달토스트',name:'蛋香甜吐司',price:'₩12,000'},{ko:'계란만두',name:'韓式蛋餃',price:'₩11,000'}],menuSource:'https://jigeum.aru8.net/ko/p/256',menuUpdated:'2026/12/05 NAVER 地圖已由使用者核實'},
  {"id":"iga","area":"弘大","category":"food","name":"李家小章魚","ko":"이가네쭈꾸미 홍대본점","description":"乾炒型小章魚，沒有湯汁；可 DIY 選擇配料，另有豬五花、韓牛大腸、蝦、花蟹與干貝組合。","mustOrder":"DIY 自選配料辣炒小章魚、章魚豬五花、章魚牛大腸組合","mustOrderKo":"🐙DIY쭈꾸미 · 쭈꾸미+삼겹살 · 쭈꾸미+대창+양배추","address":"서울특별시 마포구 어울마당로 136-5, 1.5층","hours":"每日 11:00–24:00","itineraryImage":"/images/iga-user.jpg","storeImage":"/images/iga-user.jpg","menu":[{"ko":"🐙DIY쭈꾸미🐙 나만의쭈꾸미","name":"DIY 自選配料辣炒小章魚","price":"₩12,900"},{"ko":"쭈꾸미 + 삼겹살","name":"辣炒小章魚＋豬五花","price":"₩15,900"},{"ko":"쭈꾸미+대창+양배추","name":"辣炒小章魚＋韓牛大腸＋高麗菜","price":"₩17,900"}],"menuSource":"https://pcmap.place.naver.com/restaurant/2030056907/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202612051312&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/05 NAVER 地圖已由使用者核實"},
  {"id":"yop","area":"弘大","category":"food","name":"獵奇年糕","ko":"동대문엽기떡볶이 홍대점","description":"韓式辣炒年糕專門店，可選招牌、玫瑰、麻辣及麻辣玫瑰口味；另有韓式辣燉雞、套餐與炸物配菜。","mustOrder":"招牌辣炒年糕、玫瑰奶油辣炒年糕、麻辣辣炒年糕","mustOrderKo":"엽기메뉴 · 로제메뉴 · 마라떡볶이","address":"서울특별시 마포구 어울마당로 134, 2층","hours":"每日 11:10–24:00；店內用餐 23:00 結束","itineraryImage":"https://www.yupdduk.com/bod/config/menu/%EC%97%BD%EA%B8%B0%EB%A9%94%EB%89%B4_6_1_1_1_1_1_1_2_1_1_1_1_1_1_1_1_1_1_1_1_1.png","storeImage":"https://www.yupdduk.com/bod/config/menu/%EC%97%BD%EA%B8%B0%EB%A9%94%EB%89%B4_6_1_1_1_1_1_1_2_1_1_1_1_1_1_1_1_1_1_1_1_1.png","menu":[{"ko":"엽기메뉴","name":"招牌辣炒年糕","price":"₩14,000"},{"ko":"로제메뉴","name":"玫瑰奶油辣炒年糕","price":"₩16,000"},{"ko":"마라떡볶이","name":"麻辣辣炒年糕","price":"₩16,000"}],"menuSource":"https://pcmap.place.naver.com/restaurant/33891143/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202612051313&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/05 NAVER 地圖已由使用者核實"},
  {"id":"bbq-chicken","area":"弘大","category":"food","name":"BBQ 炸雞 弘大入口店","ko":"BBQ치킨 홍대입구점","description":"韓式炸雞、烤雞與啤酒店；提供黃金橄欖系列、半半炸雞、烤雞、披薩、下酒菜、配菜及多款啤酒與 Highball。","mustOrder":"黃金橄欖炸雞、三拼炸雞拼盤、A 套餐、B 套餐","mustOrderKo":"황금올리브치킨 · 트리플 치킨 플래터 · A 세트 · B 세트","address":"서울특별시 마포구 어울마당로 115, 1층·2층","hours":"每日 10:00–翌日 06:00","itineraryImage":"","storeImage":"","menu":[{"ko":"황금올리브치킨","name":"黃金橄欖炸雞","price":"依部位選項"},{"ko":"A. 트리플 치킨 플래터","name":"三拼炸雞拼盤","price":"₩49,800"},{"ko":"A 세트","name":"A 套餐","price":"₩54,000"},{"ko":"B 세트","name":"B 套餐","price":"₩65,000"}],"menuSource":"https://pcmap.place.naver.com/restaurant/2082398850/home?entry=bmp&from=map&fromPanelNum=2&timestamp=202612051315&locale=ko&svcName=map_pcv5&searchText=BBQ%EC%B9%98%ED%82%A8#","menuUpdated":"2026/12/05 NAVER 地圖已由使用者核實"},
  {"id":"yeonnam-jokbal","area":"延南洞","category":"food","name":"延南豬腳 1987","ko":"연남족발1987 연남점","description":"招牌為炸豬腳，也有傳統豬腳、白切豬肉、生牡蠣與多種雙拼套餐；適合多人分享。","mustOrder":"炸豬腳套餐、統營生牡蠣白切豬肉套餐、炸豬腳雙拼","mustOrderKo":"족발튀김 한상 · 통영생굴보쌈 · 튀김 반반","address":"서울특별시 마포구 동교로 222, 1층","hours":"星期一至星期四 15:30–24:00；星期五至星期日 12:00–24:00；每日最後點餐 23:00","itineraryImage":"https://cf.creatrip.com/original/blog/14160/nw7t1asyfhe6svq89ivhy7r4gw39hw7u.png?d=1300x700&f=webp&q=75","storeImage":"https://megapx-assets.dcard.tw/images/91481909-ef4b-4024-87b2-165a600b2e28/640.jpeg","menu":[{"section":"套餐｜한상","ko":"족발튀김 한상","name":"炸豬腳套餐","description":"炸豬腳、9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩49,000"},{"section":"套餐｜한상","ko":"통영생굴보쌈","name":"統營生牡蠣白切豬肉套餐","description":"白切豬肉、統營生牡蠣與涼拌泡菜，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩54,000"},{"section":"海鮮／配菜｜해산물·사이드","ko":"통영생굴&겉절이","name":"統營生牡蠣＆韓式涼拌泡菜","description":"來自統營的新鮮生牡蠣，搭配爽脆、微辣調味的涼拌泡菜。","price":"₩15,000"},{"section":"雙拼套餐｜반반 한상","ko":"튀김 반반 A","name":"炸豬腳雙拼 A","description":"炸豬腳＋傳統豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩65,000"},{"section":"雙拼套餐｜반반 한상","ko":"튀김 반반 B","name":"炸豬腳雙拼 B","description":"炸豬腳＋Supreme 辣味豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩65,000"},{"section":"雙拼套餐｜반반 한상","ko":"반반 족발 한상A(족발+불족발)","name":"雙拼豬腳套餐 A（傳統豬腳＋辣味豬腳）","description":"傳統豬腳＋Supreme 辣味豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩58,000"},{"section":"雙拼套餐｜반반 한상","ko":"반반 족발 한상B(족발+보쌈)","name":"雙拼豬腳套餐 B（傳統豬腳＋白切豬肉）","description":"傳統豬腳＋白切豬肉，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩58,000"},{"section":"套餐｜한상","ko":"슈프림 불족발 한상","name":"Supreme 辣味豬腳套餐","description":"Supreme 辣味豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩45,000"},{"section":"套餐｜한상","ko":"마늘족발한상","name":"蒜香豬腳套餐","description":"蒜香豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩47,000"},{"section":"套餐｜한상","ko":"냉채족발한상","name":"涼拌豬腳套餐","description":"涼拌豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩47,000"},{"section":"套餐｜한상","ko":"족발 한상","name":"傳統豬腳套餐","description":"傳統豬腳，另附 9 道小菜、5 種醬料、豆芽湯與生菜包菜。","price":"₩42,000"},{"section":"單點豬腳／白切豬肉｜단품","ko":"단품 족발","name":"傳統豬腳（單點）","description":"傳統豬腳，另附 3 道小菜、2 種醬料、豆芽湯與生菜包菜。","price":"₩38,000"},{"section":"單點豬腳／白切豬肉｜단품","ko":"슈프림 불족발 단품","name":"Supreme 辣味豬腳（單點）","description":"辣味豬腳，另附 3 道小菜、2 種醬料、豆芽湯與生菜包菜。","price":"₩41,000"},{"section":"單點豬腳／白切豬肉｜단품","ko":"마늘족발단품","name":"蒜香豬腳（單點）","description":"蒜香豬腳，另附 3 道小菜、2 種醬料、豆芽湯與生菜包菜。","price":"₩43,000"},{"section":"單點豬腳／白切豬肉｜단품","ko":"냉채족발단품","name":"涼拌豬腳（單點）","description":"涼拌豬腳，另附 3 道小菜、2 種醬料、豆芽湯與生菜包菜。","price":"₩43,000"},{"section":"單點豬腳／白切豬肉｜단품","ko":"튀김족발 단품","name":"炸豬腳（單點）","description":"炸豬腳，另附 3 道小菜、2 種醬料、豆芽湯與生菜包菜。","price":"₩45,000"},{"section":"加點｜추가","ko":"보쌈추가","name":"追加白切豬肉","description":"白切豬肉加點。","price":"₩21,000"},{"section":"加點｜추가","ko":"슈프림불족발추가","name":"追加 Supreme 辣味豬腳","description":"Supreme 辣味豬腳加點。","price":"₩23,000"},{"section":"海鮮／配菜｜해산물·사이드","ko":"여수꼬막&감자채전","name":"麗水血蚶＆馬鈴薯絲煎餅","description":"微辣調味的新鮮血蚶，搭配外酥內軟的馬鈴薯絲煎餅。","price":"₩22,000"},{"section":"海鮮／配菜｜해산물·사이드","ko":"어리굴젓&백김치","name":"醃漬牡蠣＆白泡菜","description":"風味濃郁的醃漬牡蠣，搭配清爽白泡菜。","price":"₩15,000"},{"section":"海鮮／配菜｜해산물·사이드","ko":"냉채막국수(물/비빔)","name":"涼拌蕎麥冷麵（湯／拌）","description":"加入店家特製涼拌醬汁的招牌蕎麥麵，可選湯麵或拌麵。","price":"₩9,000"},{"section":"海鮮／配菜｜해산물·사이드","ko":"날치알마요 주먹밥","name":"飛魚卵美乃滋飯糰","description":"加入大量飛魚卵的韓式手捏飯糰。","price":"₩5,500"},{"section":"酒類｜주류","ko":"요구르트소주","name":"優格風味燒酒","description":"帶有清爽優格風味、較容易入口的調味燒酒。","price":"₩9,000"},{"section":"酒類｜주류","ko":"바나나크림 막걸리","name":"香蕉奶油馬格利米酒","description":"奶油口感搭配甜香蕉風味，店家形容類似香蕉牛奶。","price":"₩16,000"},{"section":"酒類｜주류","ko":"꿀 복숭아 막걸리","name":"蜂蜜水蜜桃馬格利米酒","description":"帶有蜂蜜香氣的水蜜桃風味馬格利米酒。","price":"₩16,000"},{"section":"酒類｜주류","ko":"청포도막걸리","name":"青葡萄馬格利米酒","description":"清爽青葡萄風味。","price":"₩16,000"},{"section":"酒類｜주류","ko":"딸기막걸리","name":"草莓馬格利米酒","description":"帶有濃郁草莓香氣的甜味馬格利米酒。","price":"₩16,000"},{"section":"無酒精飲品｜논알콜","ko":"살얼음식혜(논알콜)","name":"冰沙式韓國甜米釀（無酒精）","description":"帶有細碎冰晶的傳統甜米釀飲料。","price":"₩12,000"}],"menuSource":"https://pcmap.place.naver.com/restaurant/1068624619/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202612061034&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/06 NAVER 地圖菜單由使用者核實"},
  {"id":"peace-yeonnam","area":"延南洞","category":"food","name":"和平延南","ko":"평화연남","description":"以有湯汁的韓式鍋物為主，包含章魚、牛大腸、蝦、牛五花與雞肉等組合，也提供手作炸辣椒、炒飯及飲料。","mustOrder":"章魚牛大腸鮮蝦鍋、章魚牛五花鮮蝦鍋、手作炸辣椒","mustOrderKo":"낙곱새 전골 · 낙차새 전골 · 수제 고추튀김","address":"서울특별시 마포구 동교로 254-1","hours":"每日 11:30–22:30；星期一至星期五午休 15:30–16:30；每日最後點餐 21:30","itineraryImage":"https://www.esquirekorea.co.kr/resources_old/online/org_online_image/eq/663be032-e5f6-4705-9aa3-efde2d3c0c57.jpg","storeImage":"https://www.esquirekorea.co.kr/resources_old/online/org_online_image/eq/663be032-e5f6-4705-9aa3-efde2d3c0c57.jpg","menu":[{"section":"鍋物｜전골","ko":"낙곱새 전골(2人)","name":"章魚牛大腸鮮蝦鍋（2 人份）","description":"章魚、韓牛大腸與蝦仁火鍋。","price":"₩36,000"},{"section":"鍋物｜전골","ko":"낙차새 전골(2人)","name":"章魚牛五花鮮蝦鍋（2 人份）","description":"章魚、薄切牛五花與蝦仁火鍋。","price":"₩36,000"},{"section":"鍋物｜전골","ko":"곱도리탕 (2人)","name":"韓牛大腸雞腿肉辣燉鍋（2 人份）","description":"以雞腿肉與韓牛大腸燉煮的韓式香辣鍋。","price":"₩36,000"},{"section":"鍋物｜전골","ko":"낙곱새곱창(2人)","name":"章魚牛小腸鮮蝦鍋（2 人份）","description":"章魚、牛小腸與蝦仁火鍋。","price":"₩36,000"},{"section":"鍋物｜전골","ko":"소곱창전골(2人)","name":"牛小腸火鍋（2 人份）","description":"以牛小腸為主的韓式火鍋。","price":"₩36,000"},{"section":"炸物／配菜｜튀김·사이드","ko":"수제 고추튀김 2p","name":"手作炸辣椒（2 個）","description":"店家手工製作的炸辣椒。","price":"₩7,000"},{"section":"炸物／配菜｜튀김·사이드","ko":"수제 고추튀김 3p","name":"手作炸辣椒（3 個）","description":"店家手工製作的炸辣椒。","price":"₩10,000"},{"section":"炸物／配菜｜튀김·사이드","ko":"볶음밥 & 계란후라이 1p","name":"泡菜海苔炒飯＋煎蛋","description":"加入泡菜與海苔碎的炒飯，搭配一顆煎蛋。","price":"₩4,000"},{"section":"加點｜추가","ko":"계란후라이","name":"煎蛋","description":"單點煎蛋。","price":"₩1,000"},{"section":"加點｜추가","ko":"우동사리","name":"烏龍麵加料","description":"Q 彈有嚼勁的烏龍麵。","price":"₩2,000"},{"section":"加點｜추가","ko":"넓적 당면사리","name":"寬版冬粉加料","description":"寬版韓式冬粉。","price":"₩2,000"},{"section":"酒類｜주류","ko":"짐빔 하이볼","name":"Jim Beam 金賓 Highball","description":"Jim Beam 威士忌調製的 Highball。","price":"₩8,000"},{"section":"酒類｜주류","ko":"하이볼 샷 추가","name":"Highball 追加一份酒","description":"Highball 額外追加一份酒液。","price":"₩2,000"},{"section":"酒類｜주류","ko":"막걸리","name":"馬格利米酒","description":"韓國傳統米酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"테라 BEER","name":"TERRA 啤酒","description":"TERRA 啤酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"카스 BEER","name":"CASS 啤酒","description":"CASS 啤酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"진로 SOJU","name":"JINRO 燒酒","description":"JINRO 燒酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"참이슬 SOJU","name":"CHAMISUL 燒酒","description":"CHAMISUL 燒酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"처음처럼 SOJU","name":"CHUM CHURUM 燒酒","description":"CHUM CHURUM 燒酒。","price":"₩5,000"},{"section":"酒類｜주류","ko":"새로 SOJU","name":"SAERO 燒酒","description":"SAERO 燒酒。","price":"₩5,000"},{"section":"無酒精飲品｜음료","ko":"콜라 COLA","name":"可樂","description":"罐裝可樂。","price":"₩2,000"},{"section":"無酒精飲品｜음료","ko":"사이다 CIDER","name":"汽水","description":"罐裝汽水。","price":"₩2,000"},{"section":"無酒精飲品｜음료","ko":"제로콜라 ZERO COLA","name":"零卡可樂","description":"罐裝零卡可樂。","price":"₩2,000"}],"menuSource":"https://pcmap.place.naver.com/restaurant/1874989869/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202612061036&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/06 NAVER 地圖菜單由使用者核實"},
  {id:'brothers-yeonnam',area:'延南洞',category:'food',name:'兄弟特殊部位烤肉 延南店',ko:'형제특수부위 연남점',itineraryImage:'https://seoul.hololog.dev/_next/image?q=75&url=https%3A%2F%2Fpostfiles.pstatic.net%2FMjAyNTA4MTVfNzgg%2FMDAxNzU1MjM1MDU4NDUx.MyX18xc2tUrPu8UccHYZVl6vObRJoqoPMkRJnJ9LA18g.plwyP_BIadqKhTA936lb7W71ylxsEcUmQsYXdM3bR9Ag.JPEG%2FKakaoTalk_20250815_132041966_02.jpg%3Ftype%3Dw966&w=3840',storeImage:'https://seoul.hololog.dev/_next/image?q=75&url=https%3A%2F%2Fpostfiles.pstatic.net%2FMjAyNTA4MTVfNzgg%2FMDAxNzU1MjM1MDU4NDUx.MyX18xc2tUrPu8UccHYZVl6vObRJoqoPMkRJnJ9LA18g.plwyP_BIadqKhTA936lb7W71ylxsEcUmQsYXdM3bR9Ag.JPEG%2FKakaoTalk_20250815_132041966_02.jpg%3Ftype%3Dw966&w=3840',description:'豬肉特殊部位燒烤，店員協助烤肉；主打多種豬肉部位拼盤。',mustOrder:'豬肉拼盤、牛肉拼盤、꼬들살',mustOrderKo:'돼지한판 · 소한판 · 꼬들살',address:'서울특별시 마포구 동교로 258',hours:'每日 15:00–翌日 01:00；最後點餐 00:30',menu:[{ko:'돼지한판',name:'豬肉特殊部位拼盤',price:'₩52,000'},{ko:'소한판',name:'牛肉拼盤',price:'₩85,000'}],menuSource:'https://eatrank.co.kr/매장/형제특수부위-연남점',menuUpdated:'2026/10/13 NAVER Place 登錄資料'},
  {id:'mandong',area:'延南洞',category:'food',name:'萬東製菓',ko:'만동제과 연남점',description:'延南洞人氣麵包店，以蒜香法棍、洋蔥貝果及多款鹹甜麵包聞名；以外帶為主。',mustOrder:'蒜香法棍、洋蔥貝果、鹽味酥菠蘿',mustOrderKo:'마늘바게트 · 어니언베이글 · 소금소보로',address:'서울특별시 서대문구 연희로 32',hours:'每日 11:00–21:00',itineraryImage:'https://a.ksd-i.com/a/2018-02-05/102453-580508.jpg',storeImage:'https://a.ksd-i.com/a/2018-02-05/102453-580508.jpg',menu:[{ko:'마늘바게트',name:'蒜香法棍',price:'₩7,000'},{ko:'어니언베이글',name:'洋蔥貝果',price:'₩5,500'},{ko:'바질토마토',name:'羅勒番茄麵包',price:'₩6,200'},{ko:'소금소보로',name:'鹽味酥菠蘿',price:'₩3,600'},{ko:'밤식빵',name:'栗子吐司',price:'₩4,900'}],menuSource:'https://www.tabling.co.kr/place/677ccba766de5f06987da31d',menuUpdated:'2026/12/03 公開菜單資料'},
  {id:'little-victory',area:'延南洞',category:'food',name:'Little Victory',ko:'리틀빅토리',description:'延南洞法式甜點小店，主打費南雪、瑪德蓮、可麗露與馬卡龍；品項依每日供應。',mustOrder:'費南雪、瑪德蓮、可麗露',mustOrderKo:'휘낭시에 · 마들렌 · 까눌레',address:'서울특별시 마포구 연희로1길 41',hours:'13:00–20:00；公休日資料在不同平台有差異，出發前請確認店家 Instagram',itineraryImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20250131221136_menu1_5cd2893873a2.webp',storeImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20250131221136_menu1_5cd2893873a2.webp',menu:[{ko:'마들렌',name:'瑪德蓮',price:'₩3,800'},{ko:'까눌레',name:'可麗露',price:'₩3,300'},{ko:'마카롱',name:'馬卡龍',price:'₩3,200'},{ko:'휘낭시에',name:'費南雪',price:'₩3,200'},{ko:'티그레',name:'蒂格雷巧克力蛋糕',price:'₩3,600'}],menuSource:'https://www.tabling.co.kr/place/677ccba866de5f06987da5e2',menuUpdated:'2026/12/03 Tabling 公開菜單；公休日需再確認'},
  {id:'gopchang',"itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/750_750_20251225081111_photo3_7030100cb60e.webp","storeImage":"https://search.pstatic.net/common/?src=https%3A%2F%2Fldb-phinf.pstatic.net%2F20211219_175%2F1639894429642yDSTd_JPEG%2F1D8A395D-98F3-4372-AEBB-2AC92F0A765B.jpeg&type=f1200_800",area:'新村',category:'food',name:'善良烤腸',ko:'착한곱창',description:'新村烤腸店，已列為最終選擇。',mustOrder:'特選綜合烤腸、綜合烤腸',address:'서울특별시 서대문구 연세로9길 19, 1층',hours:'週一至週六 16:00–翌日 01:00；週日公休',menu:[{ko:'특선 모듬곱창',name:'特選綜合烤腸',price:'₩15,000'},{ko:'모듬곱창',name:'綜合烤腸',price:'₩9,900'},{ko:'소대창',name:'牛大腸',price:'₩9,900'},{ko:'소곱창',name:'牛小腸',price:'₩13,900'},{ko:'염통',name:'牛心',price:'₩8,900'},{ko:'철판볶음밥',name:'石板炒飯',price:'₩2,900'}],menuSource:'https://eatrank.co.kr/매장/착한곱창',menuUpdated:'2026 年 10 月 21 日（NAVER Place 登錄資料）'},
  {id:'sosin',"itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/750_750_20251015034543528_photo_fa9e10bbe65d.jpg","storeImage":"https://d2m29rwiahucy3.cloudfront.net/images/store/S200701_1594114772641/1594115093607_1.jpg",area:'新村',category:'food',name:'新村辣燉牛排骨',ko:'소신이쏘 신촌본점',description:'辣燉牛排骨，可選辣度；另有奶油口味。',mustOrder:'辣燉牛排骨、奶油牛排骨',mustOrderKo:'매운 소갈비찜 · 크림 소갈비찜',address:'서울특별시 서대문구 연세로5가길 19, 1층',hours:'每日 12:00–22:00；午休 15:00–17:00；最後點餐 21:00',menu:[{ko:'매운 소갈비찜 (1인)',name:'辣燉牛排骨（每人）',price:'₩17,000'},{ko:'크림 소갈비찜 (1인)',name:'奶油牛排骨（每人）',price:'₩17,500'},{ko:'평일 점심 매운 소갈비찜',name:'平日午餐辣燉牛排骨',price:'₩11,000'},{ko:'볶음밥',name:'炒飯',price:'₩2,000'},{ko:'치즈볶음밥',name:'起司炒飯',price:'₩4,000'}],menuSource:'https://www.diningcode.com/profile.php?rid=6UC0dJbfaUVx',menuUpdated:'2026 年 12 月 2 日查詢'},
  {id:'ugly-bakery',"itineraryImage":"https://d12zq4w4guyljn.cloudfront.net/20261102103036_photo9_16a9d6070c43.webp","storeImage":"https://d12zq4w4guyljn.cloudfront.net/20261102103036_photo1_16a9d6070c43.webp",area:'望遠市場',category:'food',name:'Ugly Bakery',ko:'어글리베이커리',description:'望遠洞人氣麵包店，以餡料豐富的巨型麵包、奶油麵包聞名；僅外帶，無店內用餐。每日品項及庫存依現場供應。',mustOrder:'招牌根莖雜糧麵包、抹茶巨型麵包、大蔥麵包',mustOrderKo:'구황작물덕후 · 말차 맘모스 · 감동의 대파빵',address:'서울특별시 마포구 월드컵로13길 73, 1층',hours:'週三至週日 12:00–20:00；週一、週二公休',note:'週一、週二公休；僅外帶',menu:[{ko:'구황작물덕후',name:'招牌根莖雜糧麵包',price:'₩6,000'},{ko:'말차 맘모스',name:'抹茶巨型麵包',price:'₩7,500'},{ko:'뽀또 맘모스',name:'뽀또巨型麵包',price:'₩8,000'},{ko:'감동의 대파빵',name:'大蔥麵包',price:'₩7,500'},{ko:'얼그레이 크림빵',name:'伯爵奶油麵包',price:'₩4,500'},{ko:'크림빵 (종류별)',name:'其他奶油麵包（依口味）',price:'₩4,200–5,500'}],menuSource:'https://www.diningcode.com/profile.php?rid=yWPrwPjCg3zB',menuUpdated:'2026/12/03 查詢；每日品項、價格及庫存可能調整'},
  {id:'standard',area:'聖水洞',category:'food',name:'Standard Bread',ko:'스탠다드브레드 성수',description:'麵包與吐司專門咖啡廳；招牌為可剝層的紙巾吐司及現做焦糖布蕾法式吐司。',mustOrder:'紙巾吐司、焦糖布蕾法式吐司、楓糖培根開心果吐司',mustOrderKo:'티슈식빵 · 크림브륄레 프렌치 토스트 · 메이플 베이컨 피스타치오 토스트',address:'서울특별시 성동구 성수이로18길 37, 1층',hours:'每日 09:00–21:00；最後點餐 20:30',itineraryImage:'https://ak-d.tripcdn.com/images/1mi05224x91lj5zhpDD3F.jpg?proc=source%2Ftrip',storeImage:'https://ak-d.tripcdn.com/images/1mi05224x91lj5zhpDD3F.jpg?proc=source%2Ftrip',menu:[{ko:'티슈식빵',name:'紙巾吐司',price:'₩7,900'},{ko:'크림브륄레 프렌치 토스트',name:'焦糖布蕾法式吐司',price:'₩14,900'},{ko:'메이플 베이컨 피스타치오 토스트',name:'楓糖培根開心果吐司',price:'₩16,900'},{ko:'솔티드버터 생 식빵 (half)',name:'鹽味奶油生吐司（半條）',price:'₩5,800'}],menuSource:'https://www.diningcode.com/profile.php?rid=NxVjggYF16WC',menuUpdated:'2026/12/03 公開菜單資料'},
  {id:'onion',area:'聖水洞',category:'food',name:'Cafe Onion',ko:'어니언 성수',description:'聖水洞工業風咖啡廳與麵包店，招牌麵包及咖啡適合外帶或內用。',mustOrder:'Pandoro、鹽麵包、咖啡',mustOrderKo:'팡도르 · 소금빵 · 아메리카노',address:'서울특별시 성동구 아차산로9길 8',hours:'每日 08:00–22:00',itineraryImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/10959/big_198885.jpg',storeImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/10959/big_198885.jpg',menu:[{ko:'에스프레소',name:'濃縮咖啡',price:'₩5,000'},{ko:'아메리카노',name:'美式咖啡',price:'₩5,500'},{ko:'카페라떼',name:'拿鐵',price:'₩6,000'},{ko:'팡도르',name:'Pandoro 義式甜麵包',price:'₩6,000'},{ko:'앙버터',name:'紅豆奶油麵包',price:'₩5,500'},{ko:'소금빵',name:'鹽麵包',price:'₩3,000'},{ko:'딸기바라기',name:'草莓甜點',price:'₩5,500'}],menuSource:'https://www.diningcode.com/profile.php?rid=gwMOA9twBJDG',menuUpdated:'2026/12/03 公開菜單資料'},
  {id:'butty',area:'聖水洞',category:'food',name:'BUTTY Sandwich House',ko:'버티샌드위치하우스 성수점',description:'聖水洞早午餐與三明治店，提供熱壓帕尼尼、蛋沙拉三明治及輕食。',mustOrder:'Butty Sandwich、蘑菇起司帕尼尼、蛋沙拉三明治',mustOrderKo:'버티 샌드위치 · 머쉬룸 멜트 파니니 · 에그마요 샌드위치',address:'서울특별시 성동구 뚝섬로17길 31-22',hours:'每日 09:00–19:00',itineraryImage:'https://comm.konest.com/image/board/202505/767cf054f584e6401a23acbca8d3aa9d.jpg',storeImage:'https://comm.konest.com/image/board/202505/767cf054f584e6401a23acbca8d3aa9d.jpg',menu:[{ko:'버티 샌드위치',name:'BUTTY 招牌三明治',price:'₩12,000'},{ko:'머쉬룸 멜트 파니니',name:'蘑菇起司熱壓帕尼尼',price:'₩16,000'},{ko:'그린어니언 후무스',name:'青蔥鷹嘴豆泥',price:'₩7,500'},{ko:'올리브 치즈',name:'橄欖起司',price:'₩8,500'},{ko:'포테이토 치즈',name:'馬鈴薯起司',price:'₩8,000'},{ko:'에그마요 샌드위치',name:'蛋沙拉美乃滋三明治',price:'₩13,500'},{ko:'잠봉 샌드위치',name:'法式火腿三明治',price:'₩13,000'},{ko:'그린 치킨 샌드위치',name:'青醬雞肉三明治',price:'₩14,000'}],menuSource:'https://dinner.ambitstock.com/dinner/seongsu/restaurant/%EB%B2%84%ED%8B%B0%EC%83%8C%EB%93%9C%EC%9C%84%EC%B9%98%ED%95%98%EC%9A%B0%EC%8A%A4%20%EC%84%B1%EC%88%98%EC%A0%90',menuUpdated:'2026/07/11 公開菜單資料'},
  {id:'seongsu-jokbal',area:'聖水洞',category:'food',name:'聖水豬腳',ko:'성수족발',description:'首爾知名豬腳專門店，以軟嫩豬腳為主，亦可外帶。',mustOrder:'中份豬腳、大份豬腳',mustOrderKo:'족발 중 · 족발 대',address:'서울특별시 성동구 아차산로7길 7, 1층',hours:'每日 12:00–21:40；午休 15:00–17:00',itineraryImage:'https://www.konest.com/varimg/restaurant/36778/basic.jpg',storeImage:'https://www.konest.com/varimg/restaurant/36778/basic.jpg',menu:[{ko:'족발 (중)',name:'豬腳（中）',price:'₩45,000'},{ko:'족발 (대)',name:'豬腳（大）',price:'₩50,000'},{ko:'족발 (특대)',name:'豬腳（特大）',price:'₩55,000'}],menuSource:'https://korean.visitseoul.net/attractions/Seongsu-Jokbal/KOPv7s8vc',menuUpdated:'2026/10/23 首爾觀光官方資料'},
  {id:'jojo',area:'聖水洞',category:'food',name:'JOJO 蛤蜊刀削麵',ko:'조조칼국수 성수점',description:'以蛤蜊湯刀削麵、海鮮煎餅及貝類湯品為主，適合冬天用餐。',mustOrder:'東竹蛤蜊刀削麵、章魚海鮮煎餅',mustOrderKo:'동죽칼국수 · 낙지해물파전',address:'서울특별시 성동구 성수일로8길 55, 1층',hours:'每日 10:00–21:30；最後點餐 21:00',itineraryImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20240517113503722_photo_803f03a43d34.jpg',storeImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20240517113503722_photo_803f03a43d34.jpg',menu:[{ko:'동죽칼국수',name:'東竹蛤蜊刀削麵',price:'₩10,000'},{ko:'낙지해물파전',name:'章魚海鮮煎餅',price:'₩15,000'},{ko:'물총조개탕',name:'水槍蛤蜊湯',price:'₩12,000'}],menuSource:'https://www.diningcode.com/profile.php?rid=OjtQ8aqqQCRR',menuUpdated:'2026/12/03 公開菜單資料'},
  {id:'gongneung',area:'東大門',category:'food',name:'孔陵一隻雞',ko:'공릉닭한마리 동대문점',description:'東大門雞一隻巷內的韓式雞湯；先吃雞肉與年糕，再加刀削麵或營養粥收尾。',mustOrder:'雞一隻（2人）、刀削麵、營養粥',mustOrderKo:'닭한마리 · 칼국수사리 · 영양죽',address:'서울특별시 종로구 종로40가길 20',hours:'每日 10:30–22:30；最後點餐 21:30',itineraryImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/10612/big_323933.jpg',storeImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/10612/big_323933.jpg',menu:[{ko:'닭한마리 (2인)',name:'雞一隻（2人份）',price:'₩33,000'},{ko:'닭한마리반 (3인)',name:'雞一隻半（3人份）',price:'₩49,000'},{ko:'닭두마리 (4인)',name:'雞兩隻（4人份）',price:'₩66,000'},{ko:'추가 반마리',name:'追加半隻雞',price:'₩17,000'},{ko:'칼국수사리',name:'刀削麵加料',price:'₩2,000'},{ko:'감자사리',name:'馬鈴薯加料',price:'₩3,000'},{ko:'영양죽',name:'營養雞湯粥',price:'₩3,000'}],menuSource:'https://eatrank.co.kr/%EB%A7%A4%EC%9E%A5/%EA%B3%B5%EB%A6%89%EB%8B%AD%ED%95%9C%EB%A7%88%EB%A6%AC-%EC%A2%85%EB%A1%9C5%EA%B0%80',menuUpdated:'2026/10/25 NAVER Place 登錄資料'},
  {id:'brothers-gongdeok',area:'孔德',category:'food',name:'兄弟特殊部位烤肉 孔德店',ko:'형제특수부위 공덕점',itineraryImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20260212105816004_photo_fa9e10bbe65d.webp',storeImage:'https://d12zq4w4guyljn.cloudfront.net/750_750_20260212105816004_photo_fa9e10bbe65d.webp',description:'特殊部位炭火烤肉；可選豬肉拼盤及韓牛部位。',mustOrder:'豬肉拼盤、꼬들살、牛肉拼盤',mustOrderKo:'돼지한판 · 꼬들살 · 소한판',address:'서울특별시 마포구 도화길 50-1',hours:'每日 15:00–翌日 01:00',menu:[{ko:'돼지한판',name:'豬肉特殊部位拼盤',price:'₩56,000'},{ko:'소한판',name:'牛肉拼盤',price:'₩89,000'},{ko:'꼬들살',name:'豬頸特殊部位',price:'₩17,000'},{ko:'가브리살',name:'豬背肉',price:'₩18,000'},{ko:'항정살',name:'松阪豬',price:'₩19,000'}],menuSource:'https://eatrank.co.kr/매장/형제특수부위-공덕점',menuUpdated:'2026/10/07 NAVER Place 登錄資料'},
  {id:'mapo-samgyetang',area:'孔德',category:'food',name:'麻浦元祖人蔘雞湯',ko:'마포원조삼계탕',description:'麻浦老字號人蔘雞湯店，提供原味、藥膳、烏骨雞及漆樹雞湯等滋補料理。',mustOrder:'原味人蔘雞湯、藥膳人蔘雞湯、烏骨雞湯',mustOrderKo:'삼계탕 · 약삼계탕 · 오골계탕',address:'서울특별시 마포구 도화길 22-3',hours:'每日 11:00–23:00；最後點餐 22:00',itineraryImage:'https://comm.konest.com/image/board/202505/bb052b911ec0a8b3931f7757f04d6ac2.jpeg',storeImage:'https://comm.konest.com/image/board/202505/bb052b911ec0a8b3931f7757f04d6ac2.jpeg',menu:[{ko:'삼계탕',name:'原味人蔘雞湯',price:'₩20,000'},{ko:'약삼계탕',name:'藥膳人蔘雞湯',price:'₩24,000'},{ko:'얼큰삼계탕',name:'香辣人蔘雞湯',price:'₩26,000'},{ko:'오골계탕',name:'烏骨雞湯',price:'₩26,000'},{ko:'옻닭',name:'漆樹雞湯',price:'₩24,000'},{ko:'옻오골계탕',name:'漆樹烏骨雞湯',price:'₩28,000'},{ko:'해물파전',name:'海鮮煎餅',price:'₩17,000'},{ko:'감자전',name:'馬鈴薯煎餅',price:'₩17,000'},{ko:'인삼파전',name:'人蔘蔥煎餅',price:'₩24,000'}],menuSource:'https://www.diningcode.com/profile.php?rid=n82PKwmWvxLf',menuUpdated:'2026/12/03 公開菜單資料'},
  {id:'mangwon-market',itineraryImage:'https://img.khan.co.kr/news/2024/11/09/l_2024110801000099100021194.jpg',storeImage:'https://hmstory.net/wp-content/uploads/2025/10/uirak-01-1024x768.jpg',area:'望遠市場',category:'food',name:'望遠市場',ko:'망원시장',description:'傳統市場與各式小吃；市場整體參考營業時間為每日 10:00–21:00，但各攤位營業時間及公休日不同。',mustOrder:'辣炒年糕、炸辣椒、麻花、肉餅',mustOrderKo:'떡볶이 · 고추튀김 · 꽈배기 · 떡갈비',address:'서울특별시 마포구 포은로6길 27',hours:'每日 10:00–21:00（各攤營業時間及公休日不同）'},
  {id:'loofon',area:'弘大',category:'shopping',name:'LOOFON',ko:'루프온 홍대점',itineraryImage:'https://ecimg.cafe24img.com/pg1923b34690695085/loof00/web/product/big/lw2/P00000VG.webp',storeImage:'https://ecimg.cafe24img.com/pg1923b34690695085/loof00/web/product/big/lw2/P00000VG.webp',description:'弘大大型韓系女裝店，主打日常穿搭、外套、牛仔褲、包包及飾品。',note:'品牌商品參考照',mustOrder:'韓系日常服飾、包包、飾品',mustOrderKo:'여성 의류 · 가방 · 액세서리',address:'서울특별시 마포구 와우산로21길 31, 지하 1층',hours:'每日 11:00–23:00',priceNote:'服飾依款式標價；官方線上商品可見約 ₩24,000 起，門市款式及折扣可能不同。'},
  {"id":"koclo","area":"弘大","category":"shopping","name":"KO&CLO","ko":"코앤클로 홍대","itineraryImage":"https://www.koandclo.com/img/hongdae.jpg","storeImage":"https://www.koandclo.com/img/hongdae.jpg","description":"弘大服飾購物收藏。","address":"서울특별시 마포구 홍익로3길 20, 1층","priceNote":"品牌主打平價 K-fashion；各服飾依款式與現場標價，未公開固定價目表。","mustOrder":"日常韓系穿搭、Y2K 上衣、牛仔褲","mustOrderKo":"데일리룩 · Y2K 상의 · 데님","hours":"星期一至星期四 11:00–23:00；星期五、星期六 11:00–24:00；星期日 11:00–23:00"},
  {"id":"chimney","area":"弘大","category":"food","name":"Chimney Mansion","ko":"침니맨션","itineraryImage":"https://cdn.datepop.co.kr/image/seoul/mapo/15783_spot_thumbnail_1729820780.jpg","storeImage":"https://cdn.datepop.co.kr/image/seoul/mapo/15783_spot_thumbnail_1729820780.jpg","description":"弘大煙囪麵包與咖啡店，提供點餐後現烤的招牌煙囪麵包、自製冰淇淋、甜鹹麵包及咖啡；另有冬季限定商品。","address":"서울특별시 마포구 잔다리로6길 14","hours":"星期一至星期五 11:00–20:00；星期六、星期日 10:00–21:00（NAVER 地圖已由使用者核實，2026/12/06）","mustOrder":"Chimney Pepper、Chimney Salt 招牌煙囪麵包；Chimney Ice Cream（C.I.C）","mustOrderKo":"침니페퍼 · 침니솔트 · 침니 아이스크림(C.I.C)","menu":[{"section":"咖啡｜커피","ko":"아메리카노","name":"美式咖啡","description":"","price":"₩5,000"},{"section":"咖啡｜커피","ko":"카페라떼","name":"拿鐵咖啡","description":"","price":"₩5,500"},{"section":"咖啡｜커피","ko":"바닐라 라떼","name":"香草拿鐵","description":"","price":"₩5,800"},{"section":"咖啡｜커피","ko":"캐러멀 라떼","name":"焦糖拿鐵","description":"","price":"₩5,800"},{"section":"冬季限定｜겨울 시즌 한정","ko":"슈톨렌","name":"史多倫（Stollen）","description":"冬季限定販售。","price":"₩20,000"},{"section":"冬季限定｜겨울 시즌 한정","ko":"진저쿠키","name":"薑餅（Ginger Cookie）","description":"冬季限定販售。","price":"₩3,800"},{"section":"招牌煙囪麵包｜시그니처 굴뚝빵","ko":"침니페퍼(Chimney Pepper)","name":"煙囪胡椒（Chimney Pepper）","description":"點餐後現烤的 Chimney Mansion 招牌煙囪麵包。","price":"₩6,000"},{"section":"招牌煙囪麵包｜시그니처 굴뚝빵","ko":"침니솔트(Chimney Salt)","name":"煙囪海鹽（Chimney Salt）","description":"點餐後現烤的 Chimney Mansion 招牌煙囪麵包。","price":"₩6,000"},{"section":"招牌煙囪麵包｜시그니처 굴뚝빵","ko":"침니 아이스크림(C.I.C)","name":"煙囪冰淇淋（C.I.C）","description":"Chimney Mansion 自製冰淇淋，搭配煙囪麵包。","price":"₩7,500"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"베이비 피스타(Baby Pista)","name":"Baby Pista 開心果口味","description":"白巧克力、開心果。","price":"₩4,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"커스터드침니(C.C)","name":"卡士達煙囪麵包（C.C）","description":"肉桂、卡士達、香草籽。","price":"₩4,500"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"세서미침니(Black Sesame)","name":"黑芝麻煙囪麵包","description":"肉桂、黑芝麻、香草籽。","price":"₩4,500"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"밀크초코침니(Milk Choco)","name":"牛奶巧克力煙囪麵包","description":"牛奶巧克力、卡士達、巧克力蛋糕。","price":"₩4,500"},{"section":"鹹味煙囪麵包｜식사빵","ko":"머쉬룸 크림(M.C)","name":"蘑菇奶油（M.C）","description":"蘑菇、培根、奶油。","price":"₩6,500"},{"section":"鹹味煙囪麵包｜식사빵","ko":"침니 샌드위치(C.S)","name":"煙囪三明治（C.S）","description":"Jambon 火腿、番茄、高達起司、雞蛋。","price":"₩6,500"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"토마토바질필드(T.B)","name":"番茄羅勒（T.B）","description":"日曬番茄、羅勒青醬、奶油乳酪。","price":"₩4,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"레몬 샤이닝(L.S)","name":"檸檬閃耀（L.S）","description":"檸檬卡士達、糖霜、乾燥檸檬。","price":"₩4,400"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"초콜릿 맨션(C.M)","name":"巧克力 Mansion（C.M）","description":"巧克力奶油、果仁糖甘納許、巧克力酥粒。","price":"₩4,700"},{"section":"鹹味煙囪麵包｜식사빵","ko":"루꼴라&잠봉(A&J)","name":"芝麻葉＆Jambon 火腿（A&J）","description":"Jambon 火腿、芝麻葉。","price":"₩5,000"},{"section":"鹹味煙囪麵包｜식사빵","ko":"미트 치즈볼(M.C)","name":"肉丸起司球（M.C）","description":"肉丸、肉醬、切達起司。","price":"₩7,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"럭키 침니맨(L.C.M)","name":"幸運煙囪人（L.C.M）","description":"開心果奶油、黑醋栗醬、碎堅果。","price":"₩5,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"에그에그(Egg Egg)","name":"Egg Egg 蛋蛋口味","description":"馬斯卡彭起司、雞蛋、美乃滋。","price":"₩4,800"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"솔티드 캐러멜(S.C)","name":"海鹽焦糖（S.C）","description":"焦糖奶油、焦糖醬、酥粒。","price":"₩4,400"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"메론거북이(Turtle Melone)","name":"哈密瓜烏龜（Turtle Melone）","description":"哈密瓜餅乾、哈密瓜奶油。","price":"₩5,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"피넛츠하우스(PeanutsHouse)","name":"花生小屋（PeanutsHouse）","description":"烘烤花生、黑巧克力、焦糖醬。","price":"₩3,800"},{"section":"鹹味煙囪麵包｜식사빵","ko":"파파마요(Papa Mayo)","name":"Papa Mayo 明太子美乃滋","description":"明太子、美乃滋醬、海苔。","price":"₩4,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"갈릭브레드(Garlic Bread)","name":"蒜香麵包（Garlic Bread）","description":"蒜末、奶油、煉乳。","price":"₩3,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"마롱 스톤(Marron Stone)","name":"栗子石（Marron Stone）","description":"馬斯卡彭奶油、栗子醬、糖漬栗子。","price":"₩5,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"레이디 피치(Lady Peach)","name":"蜜桃淑女（Lady Peach）","description":"伯爵茶奶油、牛奶巧克力甘納許、桃子。","price":"₩4,700"},{"section":"鹹味煙囪麵包｜식사빵","ko":"포테이토맨(Potato Man)","name":"馬鈴薯人（Potato Man）","description":"馬鈴薯沙拉、培根脆片。","price":"₩5,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"더티(Dirty)","name":"Dirty 可可黑巧克力","description":"可可粉、黑巧克力。","price":"₩3,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"침침체리(C.C.C)","name":"櫻桃煙囪（C.C.C）","description":"香緹鮮奶油、黑巧克力奶油、黑櫻桃。","price":"₩5,000"},{"section":"鹹味煙囪麵包｜식사빵","ko":"나이스투미트유(N.T.M.Y)","name":"Nice to Meet You（N.T.M.Y）","description":"肉醬、香腸、墨西哥辣椒、日曬番茄。","price":"₩5,200"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"화이트 더스트(White Dust)","name":"白色粉塵（White Dust）","description":"黑巧克力、椰子絲。","price":"₩3,700"},{"section":"鹹味煙囪麵包｜식사빵","ko":"미스터페퍼로니(Mr.P)","name":"Mr. Pepperoni 辣香腸口味","description":"義式辣香腸、切達起司、黑胡椒。","price":"₩3,800"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"챠콜(Charcoal)","name":"木炭（Charcoal）","description":"柳橙奶油乳酪、可可粉。","price":"₩4,400"},{"section":"鹹味煙囪麵包｜식사빵","ko":"폴드포크","name":"手撕豬肉（Pulled Pork）","description":"手撕豬肉、涼拌高麗菜、莎莎醬、蘿蔓生菜。","price":"₩7,000"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"대디스 럼(Daddy's Rum)","name":"爸爸的蘭姆酒（Daddy's Rum）","description":"香緹鮮奶油、無花果、蘭姆酒基底。","price":"₩4,800"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"맘모스(Mammoth)","name":"猛獁象（Mammoth）","description":"鮮奶油、豌豆餡、草莓果醬、栗子碎、花生酥粒。","price":"₩4,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"애쉬(Ash)","name":"灰燼（Ash）","description":"黑芝麻奶油、黑芝麻甘納許、黃豆粉麻糬。","price":"₩4,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"그랜드 마(Grand Ma)","name":"奶奶（Grand Ma）","description":"整顆紅豆、艾草甘納許、奶油。","price":"₩4,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"베이비 콘(Baby Corn)","name":"小玉米（Baby Corn）","description":"玉米奶油、卡士達、玉米。","price":"₩4,700"},{"section":"甜味煙囪麵包｜달콤한 굴뚝빵","ko":"레인보우(Rainbow)","name":"彩虹（Rainbow）","description":"彩色糖粒。","price":"₩3,700"}],"menuSource":"https://pcmap.place.naver.com/restaurant/1624486282/home?fromPanelNum=1&additionalHeight=76&timestamp=202612061029&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/06 NAVER 地圖菜單已由使用者核實"},
  {id:'chaakan',area:'聖水洞',category:'shopping',name:'CHAAKAN｜착한구두',ko:'착한구두 성수 스페이스',itineraryImage:'https://ak-d.tripcdn.com/images/1mi672234d3yxzitt030A.jpg?proc=source%2Ftrip',storeImage:'https://ak-d.tripcdn.com/images/1mi672234d3yxzitt030A.jpg?proc=source%2Ftrip',description:'韓國女鞋品牌實體店，提供平底鞋、跟鞋、靴款及日常鞋款。',mustOrder:'平底鞋、樂福鞋、短靴',mustOrderKo:'플랫슈즈 · 로퍼 · 앵클부츠',address:'서울특별시 성동구 성수동2가 325-17, B1–2층',hours:'每日 11:00–22:00；全年無休',priceNote:'鞋款價格依款式、尺寸及促銷活動標價。'},
  {id:'musinsa-hd',area:'弘大',category:'shopping',name:'MUSINSA Store 弘大',ko:'무신사 스토어 홍대',itineraryImage:'https://image.fnnews.com/resource/media/image/2023/11/16/202311160831213301_l.jpg',storeImage:'https://image.fnnews.com/resource/media/image/2023/11/16/202311160831213301_l.jpg',description:'多品牌韓系服飾。',address:'서울특별시 마포구 양화로 164, B1–3층',priceNote:'各品牌服飾、鞋款價格不同；以店內標價及當期折扣為準。',mustOrder:'韓系街頭服飾、球鞋、日常穿搭',mustOrderKo:'스트리트웨어 · 스니커즈 · 데일리룩',hours:'每日 11:00–23:00',},
  {id:'musinsa-mega',area:'聖水洞',category:'shopping',name:'MUSINSA Mega Store',ko:'무신사 메가스토어 성수',itineraryImage:'https://t1.daumcdn.net/news/202604/25/552795-r1dG8V7/20260425081507410gzel.jpg',storeImage:'https://t1.daumcdn.net/news/202604/25/552795-r1dG8V7/20260425081507410gzel.jpg',description:'大型多品牌服飾店。',address:'서울특별시 성동구 성수이로 62',priceNote:'各品牌服飾、球鞋與美妝商品依品牌及活動標價。',mustOrder:'球鞋、街頭服飾、生活風格品牌',mustOrderKo:'스니커즈 · 스트리트웨어 · 라이프스타일',hours:'每日 11:00–22:00',},
  {id:'musinsa-daelim',area:'聖水洞',category:'shopping',name:'MUSINSA Store 聖水',ko:'무신사 스토어 성수',itineraryImage:'https://static.msscdn.net/global/static/promotion/MSSshowcase/assets/kv_mb.png',storeImage:'https://static.msscdn.net/global/static/promotion/MSSshowcase/assets/kv_mb.png',description:'聖水多品牌韓系服飾店；原收藏名稱「大林倉庫」與實際官方門市名稱不同，已依官方資料更正。',address:'서울특별시 성동구 성수이로 74',priceNote:'各品牌服飾與鞋款依品牌及活動標價。',mustOrder:'韓系服飾、球鞋、品牌快閃',mustOrderKo:'K-패션 · 스니커즈 · 브랜드 팝업',hours:'每日 11:00–22:00',note:'已對照官方資料修正：可確認的門市是「MUSINSA Store 聖水（무신사 스토어 성수）」，地址為 성수이로 74；不是大林倉庫內的門市。',},
  {id:'olive-n',area:'聖水洞',category:'shopping',name:'Olive Young N 聖水旗艦店',ko:'올리브영 N 성수',itineraryImage:'https://img.khan.co.kr/news/2024/11/21/news-p.v1.20241121.f8c8792d7b134db7b90fd354c4beff06.jpg',storeImage:'https://img.khan.co.kr/news/2024/11/21/news-p.v1.20241121.f8c8792d7b134db7b90fd354c4beff06.jpg',description:'保養、彩妝與藥妝；已指定前往。',address:'서울특별시 성동구 연무장7길 13, 팩토리얼 성수',priceNote:'保養、彩妝及健康商品依品牌與規格標價，常有套組及折扣。',mustOrder:'韓國保養品、彩妝、健康食品',mustOrderKo:'스킨케어 · 메이크업 · 건강식품',hours:'每日 10:00–22:00',},
  {id:'nyunyu',area:'聖水洞',category:'shopping',name:'NYUNYU 聖水店',ko:'뉴뉴 성수',itineraryImage:'https://media.triple.guide/triple-cms/c_limit%2Cf_auto%2Ch_2048%2Cw_2048/87956afb-581d-4071-a4ce-87a9e3d1c437.jpeg',storeImage:'https://media.triple.guide/triple-cms/c_limit%2Cf_auto%2Ch_2048%2Cw_2048/87956afb-581d-4071-a4ce-87a9e3d1c437.jpeg',description:'飾品、帽子與配件。',address:'서울특별시 성동구 연무장길 89',priceNote:'飾品與服飾依款式標價，商品種類多且價格會依系列不同。',mustOrder:'耳環、項鍊、帽子、髮飾',mustOrderKo:'귀걸이 · 목걸이 · 모자 · 헤어 액세서리',hours:'每日 10:00–23:00',},
  {id:'dundun',area:'東大門',category:'shopping',name:'dundun 東大門',ko:'던던 동대문',itineraryImage:'https://img.etoday.co.kr/pto_db/2024/09/20240928124615_2082749_1200_675.jpg',storeImage:'https://img.etoday.co.kr/pto_db/2024/09/20240928124615_2082749_1200_675.jpg',description:'綜合購物商場，含大創。',address:'서울특별시 중구 을지로 264',priceNote:'商場內各品牌及樓層獨立定價；以各櫃位標價為準。',mustOrder:'服飾、鞋款、生活用品、Daiso',mustOrderKo:'의류 · 신발 · 생활용품 · 다이소',hours:'一般商店 10:30–21:00；餐飲 11:00–21:00；咖啡／酒吧 10:30–23:00；春節及中秋當日公休',},
  {id:'apm',area:'東大門',category:'shopping',name:'apM PLACE 本館',ko:'apM 플레이스',itineraryImage:'https://image.ajunews.com/content/image/2026/05/08/20260508083431701683.png',storeImage:'https://image.ajunews.com/content/image/2026/05/08/20260508083431701683.png',description:'東大門女性服飾批發商場；B1 LONDON FLAT B123，批發購買可能要求同款兩件。',mustOrder:'韓系女裝、包包、飾品',mustOrderKo:'여성 의류 · 가방 · 액세서리',address:'서울특별시 중구 을지로 276-1',hours:'週日 20:00–週一 05:00；週一至週四 20:00–翌日 05:00；週五、週六休息',priceNote:'批發及零售價格依店家、款式與購買件數而異。',note:'彈性安排'},
  {id:'goto',area:'高速巴士地下街',category:'shopping',name:'高速巴士地下街 GOTO MALL',ko:'고투몰',itineraryImage:'https://photo.paine0602.com/2022/08/goto-mall-21.jpg',storeImage:'https://photo.paine0602.com/2022/08/goto-mall-21.jpg',description:'大型地下購物街，販售平價服飾、大衣、毛衣、褲子、包包、飾品及生活用品。',mustOrder:'大衣、毛衣、褲子、包包與飾品',mustOrderKo:'코트 · 니트 · 바지 · 가방 · 액세서리',address:'서울특별시 서초구 신반포로 지하 200',hours:'每日 10:00–22:00；春節及中秋當日休息',priceNote:'各店獨立定價，價格依款式及店家標價；可多店比價。',note:'建議預留較長購物時間'},
  {id:'emart',"itineraryImage":"https://cf.creatrip.com/original/blog/8743/d8zcrw7hqcui68mrcx4tlxrphfeiu9di.jpeg","storeImage":"https://static.inews24.com/v1/032248ee300a3d.jpg",area:'新村',category:'shopping',name:'E-Mart 新村店',ko:'이마트 신촌점',description:'零食、泡麵、食品與 1+1 採買。',note:'退稅服務',address:'서울 마포구 신촌로 94',hours:'10:00–22:30',taxRefund:'單筆符合退稅資格的消費滿 ₩15,000、未滿 ₩1,000,000；旅程累計即時退稅消費上限 ₩5,000,000。請攜帶護照正本，結帳前詢問是否可即時退稅；B1 顧客服務中心可洽詢退稅方式。部分免稅商品不適用。'},

  {"id":"eggdrop-hongdae","area":"弘大","category":"food","name":"EGG DROP 弘大店","ko":"에그드랍 홍대입구점","itineraryImage":"https://img.bigfang.tw/2023/09/1694670597-2de40e0d504f583cda7465979f958a98.jpg","storeImage":"https://img.bigfang.tw/2023/09/1694670597-2de40e0d504f583cda7465979f958a98.jpg","description":"韓式蛋吐司與現做雞蛋三明治專門店，適合早餐或快速外帶。","address":"서울특별시 마포구 홍익로 15, 1층 4호 (서교동)","hours":"星期一至星期五 08:30–22:00；星期六、星期日 08:00–22:00（NAVER 地圖已由使用者核實，2026/12/06）","mustOrder":"美式火腿起司三明治（NAVER 標示人氣／代表品項）","mustOrderKo":"아메리칸 햄 치즈 샌드위치","menu":[{"ko":"케일 사과주스.","name":"羽衣甘藍蘋果汁","price":"₩5,500","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"길거리 토스트 세트.","name":"韓式街頭吐司套餐","price":"₩9,500","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"구운 햄 치즈 길거리 토스트 세트.","name":"炙烤火腿起司街頭吐司套餐","price":"₩10,400","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"스팸 치즈 길거리 토스트 세트.","name":"午餐肉起司街頭吐司套餐","price":"₩10,700","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"길거리 토스트","name":"韓式街頭吐司","price":"₩5,300","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"구운 햄 치즈 길거리 토스트","name":"炙烤火腿起司街頭吐司","price":"₩6,200","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"스팸 치즈 길거리 토스트","name":"午餐肉起司街頭吐司","price":"₩6,500","section":"新推出菜單｜새로 나온 메뉴"},{"ko":"아메리칸 햄 치즈 샌드위치","name":"美式火腿起司三明治（人氣／代表品項）","price":"₩5,600","section":"人氣推薦｜추천 메뉴"},{"ko":"굿모닝 브런치 에디션.","name":"Good Morning 早午餐系列","price":"₩11,500","section":"早午餐迪士尼系列｜브런치 디즈니 에디션"},{"ko":"아메리칸 브런치 에디션.","name":"American 美式早午餐系列","price":"₩12,500","section":"早午餐迪士尼系列｜브런치 디즈니 에디션"},{"ko":"아보가든 브런치 에디션.","name":"Avo Garden 酪梨早午餐系列","price":"₩14,500","section":"早午餐迪士尼系列｜브런치 디즈니 에디션"},{"ko":"미스터에그 세트.","name":"Mr. Egg 招牌蛋吐司套餐","price":"₩8,900","section":"套餐｜세트"},{"ko":"아메리칸 햄 치즈 세트.","name":"美式火腿起司套餐","price":"₩10,000","section":"套餐｜세트"},{"ko":"베이컨 더블 치즈 세트.","name":"雙倍培根起司套餐","price":"₩10,000","section":"套餐｜세트"},{"ko":"햄 앤 치즈 프렌치토스트 세트.","name":"火腿起司法式吐司套餐","price":"₩10,000","section":"套餐｜세트"},{"ko":"갈릭 베이컨 치즈 세트.","name":"蒜香培根起司套餐","price":"₩10,500","section":"套餐｜세트"},{"ko":"비프 데리야끼 샌드위치 세트.","name":"照燒牛肉三明治套餐","price":"₩11,100","section":"套餐｜세트"},{"ko":"아보홀릭 세트.","name":"酪梨控套餐","price":"₩10,500","section":"套餐｜세트"},{"ko":"베이컨 딥치즈 번 세트.","name":"培根濃起司麵包套餐","price":"₩10,500","section":"套餐｜세트"},{"ko":"클럽 샌드위치 세트.","name":"總匯三明治套餐","price":"₩10,300","section":"套餐｜세트"},{"ko":"치킨 클럽 샌드위치 세트.","name":"雞肉總匯三明治套餐","price":"₩10,900","section":"套餐｜세트"},{"ko":"길거리 토스트 세트.","name":"韓式街頭吐司套餐","price":"₩9,500","section":"套餐｜세트"},{"ko":"구운 햄 치즈 길거리 토스트 세트.","name":"炙烤火腿起司街頭吐司套餐","price":"₩10,400","section":"套餐｜세트"},{"ko":"스팸 치즈 길거리 토스트 세트.","name":"午餐肉起司街頭吐司套餐","price":"₩10,700","section":"套餐｜세트"},{"ko":"햄치즈 베이글 세트.","name":"火腿起司貝果套餐","price":"₩9,500","section":"套餐｜세트"},{"ko":"BLT 베이글 세트.","name":"BLT 貝果套餐","price":"₩10,500","section":"套餐｜세트"},{"ko":"에그 베이컨 디럭스 세트.","name":"雞蛋培根豪華貝果套餐","price":"₩11,500","section":"套餐｜세트"},{"ko":"에그 햄치즈 디럭스 세트.","name":"雞蛋火腿起司豪華貝果套餐","price":"₩11,000","section":"套餐｜세트"},{"ko":"에그 BLT 디럭스 세트.","name":"雞蛋 BLT 豪華貝果套餐","price":"₩11,000","section":"套餐｜세트"},{"ko":"굿모닝 브런치 세트.","name":"Good Morning 早午餐套餐","price":"₩10,000","section":"套餐｜세트"},{"ko":"아메리칸 브런치 세트.","name":"American 美式早午餐套餐","price":"₩11,000","section":"套餐｜세트"},{"ko":"아보가든 브런치 세트.","name":"Avo Garden 酪梨早午餐套餐","price":"₩13,000","section":"套餐｜세트"},{"ko":"미스터 에그 샌드위치","name":"Mr. Egg 招牌蛋三明治","price":"₩4,400","section":"三明治｜샌드위치"},{"ko":"아메리칸 햄 치즈 샌드위치","name":"美式火腿起司三明治","price":"₩5,600","section":"三明治｜샌드위치"},{"ko":"스팸치즈에그 샌드위치","name":"午餐肉起司蛋三明治","price":"₩5,700","section":"三明治｜샌드위치"},{"ko":"베이컨 더블 치즈 샌드위치","name":"雙倍培根起司三明治","price":"₩5,600","section":"三明治｜샌드위치"},{"ko":"햄 앤 치즈 프렌치토스트","name":"火腿起司法式吐司","price":"₩5,600","section":"三明治｜샌드위치"},{"ko":"갈릭 베이컨 치즈 샌드위치","name":"蒜香培根起司三明治","price":"₩6,200","section":"三明治｜샌드위치"},{"ko":"비프 데리야끼 샌드위치","name":"照燒牛肉三明治","price":"₩6,900","section":"三明治｜샌드위치"},{"ko":"아보홀릭 샌드위치","name":"酪梨控三明治","price":"₩6,200","section":"三明治｜샌드위치"},{"ko":"베이컨 딥치즈 번","name":"培根濃起司麵包","price":"₩6,400","section":"三明治｜샌드위치"},{"ko":"클럽 샌드위치","name":"總匯三明治","price":"₩5,900","section":"三明治｜샌드위치"},{"ko":"치킨 클럽 샌드위치","name":"雞肉總匯三明治","price":"₩6,500","section":"三明治｜샌드위치"},{"ko":"길거리 토스트","name":"韓式街頭吐司","price":"₩5,300","section":"三明治｜샌드위치"},{"ko":"구운 햄 치즈 길거리 토스트","name":"炙烤火腿起司街頭吐司","price":"₩6,200","section":"三明治｜샌드위치"},{"ko":"스팸 치즈 길거리 토스트","name":"午餐肉起司街頭吐司","price":"₩6,500","section":"三明治｜샌드위치"},{"ko":"햄치즈 베이글","name":"火腿起司貝果","price":"₩5,700","section":"貝果三明治｜베이글 샌드위치"},{"ko":"BLT 베이글","name":"BLT 貝果","price":"₩6,700","section":"貝果三明治｜베이글 샌드위치"},{"ko":"에그 베이컨 디럭스","name":"雞蛋培根豪華貝果","price":"₩7,900","section":"貝果三明治｜베이글 샌드위치"},{"ko":"에그 햄치즈 디럭스","name":"雞蛋火腿起司豪華貝果","price":"₩7,200","section":"貝果三明治｜베이글 샌드위치"},{"ko":"에그 BLT 디럭스","name":"雞蛋 BLT 豪華貝果","price":"₩7,200","section":"貝果三明治｜베이글 샌드위치"},{"ko":"굿모닝 브런치","name":"Good Morning 早午餐","price":"₩6,400","section":"早午餐｜브런치"},{"ko":"아메리칸 브런치","name":"American 美式早午餐","price":"₩7,400","section":"早午餐｜브런치"},{"ko":"아보가든 브런치","name":"Avo Garden 酪梨早午餐","price":"₩9,500","section":"早午餐｜브런치"},{"ko":"해쉬 브라운","name":"薯餅","price":"₩1,900","section":"配餐｜사이드"},{"ko":"콘 마요 해쉬 브라운","name":"玉米美乃滋薯餅","price":"₩2,600","section":"配餐｜사이드"},{"ko":"베이컨 체다 해쉬 브라운","name":"培根切達起司薯餅","price":"₩2,600","section":"配餐｜사이드"},{"ko":"반했드랍 반숙란 (2개입)","name":"半熟蛋（2 顆）","price":"₩2,900","section":"配餐｜사이드"},{"ko":"케찹","name":"番茄醬","price":"₩400","section":"配餐｜사이드"},{"ko":"딸기잼","name":"草莓果醬","price":"₩400","section":"配餐｜사이드"},{"ko":"크림치즈","name":"奶油乳酪","price":"₩1,100","section":"配餐｜사이드"},{"ko":"오렌지 드레싱","name":"柳橙沙拉醬","price":"₩800","section":"配餐｜사이드"},{"ko":"ICE 아메리카노.","name":"冰美式咖啡","price":"₩3,200","section":"咖啡｜커피"},{"ko":"HOT 아메리카노.","name":"熱美式咖啡","price":"₩3,200","section":"咖啡｜커피"},{"ko":"ICE 카페라떼.","name":"冰拿鐵","price":"₩3,900","section":"咖啡｜커피"},{"ko":"HOT 카페라떼.","name":"熱拿鐵","price":"₩3,900","section":"咖啡｜커피"},{"ko":"ICE 바닐라라떼.","name":"冰香草拿鐵","price":"₩4,500","section":"咖啡｜커피"},{"ko":"HOT 바닐라라떼.","name":"熱香草拿鐵","price":"₩4,500","section":"咖啡｜커피"},{"ko":"케일 사과주스.","name":"羽衣甘藍蘋果汁","price":"₩5,500","section":"飲品｜음료"},{"ko":"100% 착즙 수박 주스.","name":"100% 現榨西瓜汁","price":"₩4,300","section":"飲品｜음료"},{"ko":"100% 착즙 사과 주스.","name":"100% 現榨蘋果汁","price":"₩4,900","section":"飲品｜음료"},{"ko":"100% 착즙 오렌지 주스.","name":"100% 現榨柳橙汁","price":"₩4,100","section":"飲品｜음료"},{"ko":"핑크 딸기라떼","name":"粉紅草莓拿鐵","price":"₩3,700","section":"飲品｜음료"},{"ko":"레몬 에이드","name":"檸檬氣泡飲","price":"₩3,900","section":"飲品｜음료"},{"ko":"자몽 에이드","name":"葡萄柚氣泡飲","price":"₩3,900","section":"飲品｜음료"},{"ko":"ICE 제주말차라떼.","name":"冰濟州抹茶拿鐵","price":"₩4,500","section":"飲品｜음료"},{"ko":"HOT 제주말차라떼.","name":"熱濟州抹茶拿鐵","price":"₩4,500","section":"飲品｜음료"},{"ko":"ICE 밀크초콜릿.","name":"冰牛奶巧克力","price":"₩4,500","section":"飲品｜음료"},{"ko":"HOT 밀크초콜릿.","name":"熱牛奶巧克力","price":"₩4,500","section":"飲品｜음료"},{"ko":"ICE 신선한우유.","name":"冰鮮奶","price":"₩3,500","section":"飲品｜음료"},{"ko":"HOT 신선한 우유.","name":"熱鮮奶","price":"₩3,500","section":"飲品｜음료"},{"ko":"코카콜라 355ml","name":"可口可樂 355ml","price":"₩2,000","section":"飲品｜음료"},{"ko":"코카콜라 제로 355ml","name":"零卡可口可樂 355ml","price":"₩2,000","section":"飲品｜음료"},{"ko":"스프라이트 355ml","name":"雪碧 355ml","price":"₩2,000","section":"飲品｜음료"},{"ko":"환타 포도 350ml","name":"芬達葡萄口味 350ml","price":"₩2,000","section":"飲品｜음료"},{"ko":"씨그램 350ml","name":"Seagram 氣泡水 350ml","price":"₩1,900","section":"飲品｜음료"},{"ko":"생수","name":"瓶裝水","price":"₩1,000","section":"飲品｜음료"}],"menuSource":"https://pcmap.place.naver.com/restaurant/1775390526/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202612060019&locale=ko&svcName=map_pcv5#","menuUpdated":"2026/12/06 NAVER 地圖菜單已由使用者核實"},
  {id:'hemeko-hongdae',area:'弘大',category:'shopping',name:'HEMEKO 弘大店',ko:'헤메코 홍대점',itineraryImage:'https://www.indiesalon.co.kr/wp_images/%EC%99%B8%EB%B6%80-01_%EC%88%98%EC%A0%95.jpg',storeImage:'https://www.indiesalon.co.kr/wp_images/%EC%99%B8%EB%B6%80-01_%EC%88%98%EC%A0%95.jpg',description:'韓國美妝選物店，集合彩妝、保養及護髮品牌，可現場試用及選購韓國小眾與人氣美妝。',address:'서울특별시 마포구 홍익로 25, 지하 1층',hours:'每日 10:00–23:00（NAVER 地圖已由使用者核實，2026/12/06）',mustOrder:'韓國彩妝、護唇產品、保養及護髮商品',mustOrderKo:'한국 메이크업 · 립 케어 · 스킨케어 · 헤어 케어',priceNote:'各品牌、商品及容量分別定價，依門市商品標籤及當期活動為準。',note:'照片為弘大 HEMEKO 門市外觀；樓層資料以門市資訊為準。'},
  {id:'olive-young-doota',area:'東大門',category:'shopping',name:'Olive Young DOOTA 店',ko:'올리브영 두타점',itineraryImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/2680/big_407202.jpg',storeImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/2680/big_407202.jpg',description:'位於 DOOTA 購物中心地下二樓的 Olive Young 美妝及生活保健用品店，可採買韓國保養、彩妝、身體護理與日常用品。',address:'서울특별시 중구 장충단로 275, 두타몰 지하 2층',hours:'每日 10:30–24:00（商家資料；商場及節日營業時間可能調整）',mustOrder:'韓國保養品、面膜、防曬、彩妝及身體護理用品',mustOrderKo:'스킨케어 · 마스크팩 · 선크림 · 메이크업 · 바디케어',priceNote:'各品牌及容量分別定價；依現場標價、會員折扣及當期促銷為準。',note:'DOOTA 店，非 Hyundai City Outlet 內的 Olive Young 分店。'},
  {id:'hyundai-city-outlet',area:'東大門',category:'shopping',name:'現代 City Outlet 東大門店',ko:'현대시티아울렛 동대문점',itineraryImage:'https://cdn-ak.f.st-hatena.com/images/fotolife/m/mlc510/20240730/20240730160452.jpg',storeImage:'https://cdn-ak.f.st-hatena.com/images/fotolife/m/mlc510/20240730/20240730160452.jpg',description:'東大門大型購物商場，集合服飾、鞋款、生活風格品牌、餐飲與咖啡店，可安排室內購物及用餐。',address:'서울특별시 중구 장충단로13길 20',hours:'週一至週四 10:30–21:00；週五至週日 10:30–21:30（樓層及節日時間可能不同）',mustOrder:'韓系服飾、鞋款、包包、生活風格品牌及商場餐飲',mustOrderKo:'K-패션 · 신발 · 가방 · 라이프스타일 · 식음료',priceNote:'各品牌及櫃位獨立定價；依商品標價、折扣及活動為準。',note:'商場官方名稱為 Hyundai City Outlet Dongdaemun；勿與 DOOTA 混為同一商場。'},
  {id:'hetras-seongsu',area:'聖水洞',category:'shopping',name:'HETRAS 聖水店',ko:'헤트라스 성수점',itineraryImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/20602/big_383513.jpg',storeImage:'https://www.hanchao.com/varimg/photogallery/Article_Photo/20602/big_383513.jpg',description:'香氛與生活用品品牌門市，可試聞香水、擴香、護手霜及身體護理商品。',address:'서울특별시 성동구 연무장길 68',hours:'每日 11:00–22:00（品牌官方門市資料）',mustOrder:'香水、室內擴香、護手霜、身體清潔與護理用品',mustOrderKo:'향수 · 디퓨저 · 핸드크림 · 바디케어',priceNote:'依商品種類、容量及組合定價；以門市及官方商品標價為準。',note:'聖水店；非東大門分店。'},
  {id:'loe-seongsu',area:'聖水洞',category:'shopping',name:'LOE 聖水店',ko:'로에 성수',itineraryImage:'https://m.loe-cosmetics.com/file_data/cureson1/2025/07/02/4aa54d08fec9b9621de55999a4ab49ce.jpg',storeImage:'https://m.loe-cosmetics.com/file_data/cureson1/2025/07/02/4aa54d08fec9b9621de55999a4ab49ce.jpg',description:'韓國香氛與生活風格品牌 LOE 聖水旗艦店，可體驗品牌香氣、選購香水及居家香氛，並提供香氛刻字服務。',address:'서울특별시 성동구 연무장길 57',hours:'每日 11:00–21:00（品牌官方門市資料）',mustOrder:'香水、擴香及居家香氛；購買香水或擴香可詢問免費刻字服務',mustOrderKo:'향수 · 디퓨저 · 홈 프래그런스',priceNote:'各香氛品項及容量分別定價；依官方商品與門市標價為準。',note:'聖水店；非東大門分店。'},

];

const places: Place[] = placeRecords.map(place => ({ ...place, ...storeAudit[place.id]?.corrections }));

const areaNames = ['全部','弘大','延南洞','聖水洞','東大門','孔德','新村','望遠市場','高速巴士地下街'];
const dayPlans = [
  {date:'12/21',weekday:'一',title:'抵達首爾・新村',areas:['新村','弘大'],summary:'仁川機場 → 弘大入口站 → 住宿寄放行李 → MONEY BOX 換匯 → 新村商圈 → 返回弘大。',focus:'午餐安排新村辣燉牛排骨、晚餐安排善良烤腸；餐後採買 E-Mart 與 ACE Mart。'},
  {date:'12/22',weekday:'二',title:'弘大・延南洞',areas:['弘大','延南洞'],summary:'午餐金熟成 → 弘大、延南洞逛街購物 → 晚餐一沙鉢居酒屋。',focus:'以步行串接弘大與延南洞店家，不另外安排地鐵。'},
  {date:'12/23',weekday:'三',title:'聖水洞・孔德',areas:['聖水洞','孔德'],summary:'聖水洞午餐 JOJO 蛤蜊刀削麵 → 聖水商圈購物 → 孔德晚餐麻浦元祖人蔘雞湯 → 返回弘大。',focus:'弘大入口站出發，聖水洞與孔德之間搭乘地鐵轉乘。'},
  {date:'12/24',weekday:'四',title:'醫美・高速巴士地下街・東大門',areas:['弘大','高速巴士地下街','東大門'],summary:'11:30 弘大醫美診所 → 午餐李家小章魚 → GOTO MALL → 東大門購物 → 晚餐孔陵一隻雞 → 返回弘大。',focus:'醫美療程預計 2～3 小時；診所位於弘大，診所與李家小章魚之間步行即可。'},
  {date:'12/25',weekday:'五',title:'退房・望遠市場・返台',areas:['望遠市場'],summary:'12:00 退房、倒垃圾 → 弘大入口站置物櫃寄放行李（MONEY BOX 備案）→ 望遠市場 → 15:45 返回弘大領行李 → AREX 前往仁川機場 T1。',focus:'長榮 BR159 於 19:45 起飛，預計約 17:00–17:15 抵達仁川機場。'},
];

const naverSearch = (query: string) => 'https://map.naver.com/p/search/' + encodeURIComponent(query);
const priceText = (p: Place) => p.priceNote || (p.menu?.length ? '已找到可查證菜單' : p.category === 'food' ? '目前沒有可核實的公開價格，不顯示猜測數字' : p.category === 'service' ? '換匯服務；行李寄存費用請以店家現場確認為準' : '依商品／品項現場標價');

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const end = new Date('2026-12-21T07:05:00+08:00').getTime();
  const left = Math.max(0, end - now);
  return {days:Math.floor(left/86400000),hours:Math.floor(left%86400000/3600000),minutes:Math.floor(left%3600000/60000),seconds:Math.floor(left%60000/1000),started:now>=end};
}

function PageHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {
  return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}

function Sidebar() {
  const links = [
    {to:'/',label:'旅行首頁',icon:House,end:true},{to:'/itinerary',label:'每日行程',icon:CalendarDays},
    {to:'/places',label:'店家',icon:Utensils},{to:'/transport',label:'交通指南',icon:MapPinned},
    {to:'/flights',label:'航班行程',icon:Plane},{to:'/packing',label:'行李清單',icon:CheckSquare},
    {to:'/photos',label:'照片收藏',icon:Camera},
  ];
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><Compass size={19}/></div><div><div className="brand-name">TRAVEL COLLECTION</div><div className="brand-subtitle">A JOURNEY, WELL KEPT</div></div></div>
    <div className="sidebar-label">YOUR JOURNEY</div>
    <nav className="side-nav">{links.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>isActive?'nav-link active':'nav-link'}><Icon size={17}/><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom"><div className="read-only-note"><ShieldCheck size={15}/> 同行者免登入・唯讀</div><NavLink to="/admin" className="admin-link">管理者入口 <ChevronRight size={14}/></NavLink><div className="sidebar-edition">SEOUL EDITION · 2026</div></div>
  </aside>;
}

function MobileHeader() {
  return <header className="mobile-header"><div className="brand-mark"><Compass size={17}/></div><span className="mobile-brand">TRAVEL COLLECTION</span><NavLink to="/admin" className="mobile-admin" aria-label="管理者入口"><ShieldCheck size={18}/></NavLink></header>;
}

function MobileNav() {
  const links=[{to:'/',label:'首頁',icon:House,end:true},{to:'/itinerary',label:'行程',icon:CalendarDays},{to:'/places',label:'店家',icon:Utensils},{to:'/transport',label:'交通',icon:MapPinned},{to:'/flights',label:'航班',icon:Plane},{to:'/packing',label:'準備',icon:CheckSquare}];
  return <nav className="mobile-nav">{links.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>isActive?'mobile-nav-link active':'mobile-nav-link'}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>;
}

function SiteFooter() { return <footer className="site-footer"><span>TRAVEL COLLECTION</span><i>·</i> A personal travel journal</footer>; }

function HomePage() {
  const c=useCountdown();
  return <>
    <section className="hero"><div className="hero-topline"><span>VOL. 01 / WINTER 2026</span><span className="hero-topline-rule"/><span>SOUTH KOREA</span></div>
      <div className="hero-main"><div className="hero-copy"><div className="hero-kicker">12.21 — 12.25 <span>·</span> 5 DAYS / 4 NIGHTS</div><h1>SEOUL<span>.</span></h1><p>首爾・冬日旅行</p><div className="hero-location"><span className="hero-location-mark"/> SOUTH KOREA <span className="hero-location-divider">/</span> 首爾</div></div>
      <div className="hero-photo" role="img" aria-label="首爾城市景色"><div className="hero-photo-caption"><span>DESTINATION / 001</span><strong>Seoul, South Korea</strong></div></div></div><div className="hero-index">21 DEC — 25 DEC</div></section>
    <section className="countdown-card"><div className="countdown-heading"><div><div className="eyebrow">COUNTING DOWN TO TAKEOFF</div><h2>{c.started?'旅程已經開始':'下一站，首爾。'}</h2></div><div className="countdown-icon"><Clock3 size={19}/></div></div>
      {c.started?<p className="countdown-started">祝旅途順利，享受首爾的每一天。</p>:<div className="countdown-units"><Countdown value={c.days} label="天"/><span className="countdown-divider"/><Countdown value={c.hours} label="小時"/><span className="countdown-divider"/><Countdown value={c.minutes} label="分鐘"/><span className="countdown-divider"/><Countdown value={c.seconds} label="秒"/></div>}
      <div className="countdown-foot"><span className="countdown-foot-dot"/> 2026.12.21 MON · 07:05 TPE</div></section>
    <section className="flight-preview"><div className="flight-preview-heading"><div><div className="eyebrow">FLIGHT DETAILS</div><h2>航班行程</h2></div><NavLink to="/flights" className="flight-more">完整資訊 <ChevronRight size={14}/></NavLink></div><FlightCard compact/></section>
    <section className="notice-card"><div className="notice-icon"><House size={18}/></div><div style={{flex:1,minWidth:0}}><div className="eyebrow">ACCOMMODATION</div><h2 style={{fontSize:20,margin:"8px 0"}}>入住指南（弘大入口 9 號出口）</h2><p>13:00 後才可提前寄放行李｜16:00 入住｜12/25 12:00 退房</p><a className="outline-link" style={{marginTop:12,borderRadius:10,background:"#fff"}} href="https://kkreaboy-a11y.github.io/hongdaestuido/notime/" target="_blank" rel="noreferrer">查看入住指南 <ExternalLink size={14}/></a></div></section>
    <section className="home-plan"><div className="section-title-row"><div><div className="eyebrow">YOUR FIVE DAYS</div><h2>旅行行程</h2></div><NavLink to="/itinerary" className="flight-more">查看每日行程 <ChevronRight size={14}/></NavLink></div>
      <div className="home-days">{dayPlans.map((d,i)=><NavLink to="/itinerary" key={d.date} className="home-day"><span className="home-day-no">0{i+1}</span><span className="home-day-date">{d.date}</span><span className="home-day-title">{d.title}</span><ChevronRight size={15}/></NavLink>)}</div></section>
    <section className="notice-card"><div className="notice-icon"><ShieldCheck size={18}/></div><div><strong>同行者免登入即可查看</strong><p>把網址分享給同行者即可瀏覽；旅行內容由管理者統一維護，同行者僅能查看。</p></div></section>
    <div className="home-signoff">A LITTLE JOURNEY, A LOT TO REMEMBER.</div>
  </>;
}

function Countdown({value,label}:{value:number;label:string}) { return <div className="countdown-unit"><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>; }

function FlightCard({compact=false}:{compact?:boolean}) {
  return <div className="flight-preview-card">
    <FlightLeg date="去程｜12 月 21 日" fromTime="07:05" from="台北 TPE" toTime="10:30" to="首爾 ICN" flight="BR 170" duration="2 小時 25 分"/>
    <div className="flight-preview-divider"/>
    <FlightLeg date="回程｜12 月 25 日" fromTime="19:45" from="首爾 ICN" toTime="21:40" to="台北 TPE" flight="BR 159" duration="2 小時 55 分"/>
    {!compact&&<div className="flight-note">航班時間以航空公司及電子機票資訊為準。</div>}
  </div>;
}
function FlightLeg({date,fromTime,from,toTime,to,flight,duration}:{date:string;fromTime:string;from:string;toTime:string;to:string;flight:string;duration:string}) {
  return <div className="flight-leg"><div className="flight-leg-date">{date}</div><div className="flight-leg-route"><div className="flight-airport"><strong>{fromTime}</strong><span>{from}</span></div><div className="flight-middle"><small>{duration}</small><div className="flight-track"><Plane size={18}/></div><span>{flight}</span></div><div className="flight-airport right"><strong>{toTime}</strong><span>{to}</span></div></div></div>;
}

const PHOTO_VERSION = '20261203-7';
const photoUrl = (src?: string) => {
  if (!src) return undefined;
  if (!src.startsWith('/images/')) return src;
  const cleanPath = src.split('?')[0];
  return `${import.meta.env.BASE_URL}${cleanPath.slice(1)}?v=${PHOTO_VERSION}`;
};
function Photo({src,name}:{src?:string;name:string}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  if(!src) return null;
  if(failed)return <div className="photo-pending" role="img" aria-label={name+'照片載入失敗'}><Camera size={24}/><span>照片暫時無法載入</span><small>來源待補／請稍後重試</small></div>;
  if(src.startsWith('sprite:')) {
    const index=Number(src.slice(7));
    const x=index%3, y=Math.floor(index/3);
    return <div className="photo-sprite" role="img" aria-label={name} style={{backgroundImage:`url(${photoUrl('/images/day2-photo-sprite.webp')})`,backgroundPosition:`${x*50}% ${y*50}%`}}/>;
  }
  const isMakeBetter=name==='Make Better Things 蛋塔';
  const isLocal=src.startsWith('/images/');
  return <img className={isLocal?'local-original-photo':undefined} src={photoUrl(src)} alt={name} loading={isMakeBetter||isLocal?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>;
}
function StoreChoice({place}:{place:Place}) {
  return <NavLink to={'/places?area='+encodeURIComponent(place.area)+'&category='+place.category+'&place='+encodeURIComponent(place.id)} className="choice-card"><div className={'choice-photo '+(place.category==='food'?'food-photo':'shop-photo')}>{<CardPhoto place={place}/>}</div><strong className="choice-name">{place.name}</strong><span className="choice-ko">{place.ko}</span></NavLink>;
}

function AreaChoices({area}:{area:string}) {
  const nav=useNavigate();
  const food=places.filter(p=>p.area===area&&p.category==='food');
  const shopping=places.filter(p=>p.area===area&&p.category==='shopping');
  const shownFood=food.slice(0,2), shownShopping=shopping.slice(0,2);
  return <section className="day-area"><div className="day-area-head"><div><span className="eyebrow">{area.toUpperCase()} / AREA</span><h3>{area}</h3></div><a href={naverSearch(area+' 서울')} target="_blank" rel="noreferrer" className="map-mini-link"><MapPin size={14}/> 地區地圖</a></div>
    <div className="choice-section"><h4><Utensils size={16}/> 美食選擇</h4>{food.length?<div className="choice-grid">{shownFood.map(p=><StoreChoice key={p.id} place={p}/>)}</div>:<p className="choice-empty">目前沒有收藏美食。</p>}<button className="choice-all" onClick={()=>nav('/places?area='+encodeURIComponent(area)+'&category=food')}>查看全部 {food.length} 間美食 <ArrowRight size={16}/></button></div>
    <div className="choice-section"><h4><ShoppingBag size={16}/> 購物選擇</h4>{shopping.length?<div className="choice-grid">{shownShopping.map(p=><StoreChoice key={p.id} place={p}/>)}</div>:<p className="choice-empty">目前沒有收藏購物店家。</p>}<button className="choice-all" onClick={()=>nav('/places?area='+encodeURIComponent(area)+'&category=shopping')}>查看此區全部購物店家 <ArrowRight size={16}/></button></div>
  </section>;
}


type ItineraryStopProps = {time?:string;title:string;detail?:string;children?:React.ReactNode};
function ItineraryStop({time,title,detail,children}:ItineraryStopProps) {
  return <div style={{padding:'13px 0',borderBottom:'1px solid #dfe4df'}}>
    {time&&<div style={{fontSize:11,color:'#858b84',marginBottom:4}}>{time}</div>}
    <strong style={{fontSize:16}}>{title}</strong>
    {detail&&<p style={{margin:'6px 0 0',lineHeight:1.7}}>{detail}</p>}
    {children&&<div style={{marginTop:10}}>{children}</div>}
  </div>;
}
function InlineRoute({label,route,query}:{label:string;route:string;query:string}) {
  return <div style={{display:'flex',alignItems:'baseline',flexWrap:'wrap',gap:'4px 8px',padding:'7px 0 7px 12px',margin:'3px 0 3px 4px',borderLeft:'2px solid #d8ded8',fontSize:13,lineHeight:1.7}}>
    <span>{label} {route}</span>
    <a href={naverSearch(query)} target="_blank" rel="noreferrer" style={{fontSize:10,color:'#777780',whiteSpace:'nowrap'}}>NAVER 地圖 <ArrowUpRight size={11}/></a>
  </div>;
}
function ItineraryPlaceCards({ids}:{ids:string[]}) {
  const selectedPlaces=ids.map(id=>places.find(place=>place.id===id)).filter((place):place is Place=>Boolean(place));
  if(!selectedPlaces.length)return null;
  return <div className="choice-grid">{selectedPlaces.map(place=><StoreChoice key={place.id} place={place}/>)}</div>;
}
function ItineraryScheduleShell({children}:{children:React.ReactNode}) {
  return <section className="timeline-section"><h3>當日安排</h3><div style={{padding:'4px 0',lineHeight:1.6}}>{children}</div></section>;
}

function DayOneSchedule() {
  return <ItineraryScheduleShell>
    <ItineraryStop time="10:30" title="抵達仁川機場" detail="入境、領取行李。"/>
    <InlineRoute label="🟣 AREX 普通列車" route="仁川機場 T1 → 弘大入口站（直達，約 52～55 分鐘）" query="인천공항1터미널역 홍대입구역 공항철도"/>
    <ItineraryStop time="12:30–13:00" title="抵達弘大入口站" detail="搭乘 AREX 普通列車（各站停靠），直達弘大入口站。"/>
    <ItineraryStop time="13:00" title="住宿寄放行李" detail="住宿從 13:00 起開放提前寄放行李。若提早抵達或住宿尚未能寄放，可先到 MONEY BOX 延南洞店換匯及寄放行李，每件 4 小時 ₩5,000。"/>
    <ItineraryStop time="13:30" title="MONEY BOX 延南洞店（弘大入口站 3 號出口）" detail="兌換韓幣；完成後步行返回弘大入口站搭乘地鐵。" >
      <ItineraryPlaceCards ids={['moneybox-yeonnam']}/>
    </ItineraryStop>
    <InlineRoute label="🟢 地鐵 2 號線" route="弘大入口站 → 新村站（1站）" query="홍대입구역 신촌역 지하철 2호선"/>
    <ItineraryStop title="新村商圈（신촌）" detail="新村站 2、3 號出口｜自由逛街、購物。">
      <ItineraryPlaceCards ids={['daiso-sinchon']}/>
    </ItineraryStop>
    <ItineraryStop title="午餐：新村辣燉牛排骨（소신이쏘）" detail="店家資料標示 15:00–17:00 午休，建議在午休前抵達用餐。">
      <ItineraryPlaceCards ids={['sosin']}/>
    </ItineraryStop>
    <ItineraryStop title="新村商圈逛街" detail="自由逛街、購物。"/>
    <ItineraryStop title="晚餐：善良烤腸（착한곱창）" detail="網站目前店家資料標示週一 16:00 開門，安排為晚餐；出發前再確認當日營業時間。">
      <ItineraryPlaceCards ids={['gopchang']}/>
    </ItineraryStop>
    <ItineraryStop title="E-Mart 新村店（이마트 신촌점）" detail="新村站 7、8 號出口附近｜採買零食、食品、伴手禮。">
      <ItineraryPlaceCards ids={['emart']}/>
    </ItineraryStop>
    <ItineraryStop title="ACE Mart 新村（에이스마트）" detail="新村站 8 號出口約 218 公尺｜水果、草莓採買；貼文參考價 ₩2,980／盒，依當日標價。">
      <ItineraryPlaceCards ids={['ace-mart-sinchon']}/>
    </ItineraryStop>
    <InlineRoute label="🟢 地鐵 2 號線" route="新村站 → 弘大入口站（1站）" query="신촌역 홍대입구역 지하철 2호선"/>
    <ItineraryStop title="返回住宿" detail="弘大入口站 9 號出口｜放置購物戰利品、休息。"/>
  </ItineraryScheduleShell>;
}

function DayTwoSchedule() {
  return <ItineraryScheduleShell>
    <ItineraryStop time="午餐" title="金熟成（김숙성）" detail="弘大熟成豬肉">
      <ItineraryPlaceCards ids={['gim-suk']}/>
    </ItineraryStop>
    <ItineraryStop time="餐後" title="弘大・延南洞商圈逛街購物" detail="全天以步行串接，依店家位置自由安排順序。">
      <div style={{marginBottom:8,fontSize:12,fontWeight:600}}>弘大店家</div>
      <ItineraryPlaceCards ids={['loofon','koclo','chimney','hemeko-hongdae','musinsa-hd','off-pharmacy']}/>
      <div style={{margin:'14px 0 8px',fontSize:12,fontWeight:600}}>延南洞店家</div>
      <ItineraryPlaceCards ids={['mandong','little-victory']}/>
    </ItineraryStop>
    <ItineraryStop time="晚餐" title="一沙鉢居酒屋（한사발포차）" detail="弘大韓式居酒屋">
      <ItineraryPlaceCards ids={['hansabal']}/>
    </ItineraryStop>
    <ItineraryStop title="返回住宿" detail="從弘大／延南洞商圈步行返回弘大入口站 9 號出口附近住宿。"/>
  </ItineraryScheduleShell>;
}

function DayThreeSchedule() {
  return <ItineraryScheduleShell>
    <InlineRoute label="🟢 地鐵 2 號線" route="弘大入口站 → 聖水站（15站，直達）" query="홍대입구역 성수역 지하철 2호선"/>
    <ItineraryStop time="午餐" title="JOJO 蛤蜊刀削麵（조조칼국수）" detail="聖水站 2 號出口方向，步行前往用餐。">
      <ItineraryPlaceCards ids={['jojo']}/>
    </ItineraryStop>
    <ItineraryStop title="聖水商圈逛街購物" detail="聖水洞店家以步行串接；MUSINSA 大林倉庫收藏項目以目前已核實的 MUSINSA Store 聖水資料呈現。">
      <ItineraryPlaceCards ids={['standard','onion','butty','olive-n','hetras-seongsu','loe-seongsu','chaakan','musinsa-daelim','musinsa-mega','nyunyu']}/>
    </ItineraryStop>
    <InlineRoute label="🟢 地鐵 2 號線" route="聖水站 → 王十里站（2站）" query="성수역 왕십리역 지하철 2호선"/>
    <InlineRoute label="🟣 轉乘地鐵 5 號線" route="王十里站 → 孔德站（11站）" query="왕십리역 공덕역 지하철 5호선"/>
    <ItineraryStop time="晚餐" title="麻浦元祖人蔘雞湯（마포원조삼계탕）" detail="抵達孔德站後步行前往，約 6 分鐘；店家也鄰近 5 號線麻浦站 3 號出口。">
      <ItineraryPlaceCards ids={['mapo-samgyetang']}/>
    </ItineraryStop>
    <InlineRoute label="🟣 AREX 普通列車" route="孔德站 → 弘大入口站（1站）" query="공덕역 홍대입구역 공항철도"/>
    <ItineraryStop title="返回住宿" detail="弘大入口站 9 號出口方向步行返回住宿。"/>
  </ItineraryScheduleShell>;
}

function DayFourSchedule() {
  return <ItineraryScheduleShell>
    <ItineraryStop time="11:30" title="抵達弘大醫美診所" detail="診所位於弘大商圈；諮詢、敷麻及醫美療程，預計 2～3 小時。從住宿步行前往，不需搭地鐵。"/>
    <ItineraryStop time="療程結束後・午餐" title="李家小章魚（이가네쭈꾸미）" detail="弘大店；診所與餐廳都在弘大商圈，步行前往即可。">
      <ItineraryPlaceCards ids={['iga']}/>
    </ItineraryStop>
    <InlineRoute label="🟢 地鐵 2 號線" route="弘大入口站 → 堂山站（2站）" query="홍대입구역 당산역 지하철 2호선"/>
    <InlineRoute label="🟡 轉乘地鐵 9 號線急行" route="堂山站 → 高速巴士客運站（4站）" query="당산역 고속터미널역 9호선 급행"/>
    <ItineraryStop title="高速巴士地下街 GOTO MALL" detail="高速巴士客運站 8-1 號出口方向｜地下街自由購物。">
      <ItineraryPlaceCards ids={['goto']}/>
    </ItineraryStop>
    <InlineRoute label="🟠 地鐵 3 號線" route="高速巴士客運站 → 忠武路站（8站）" query="고속터미널역 충무로역 지하철 3호선"/>
    <InlineRoute label="🔷 轉乘地鐵 4 號線" route="忠武路站 → 東大門歷史文化公園站（1站）" query="충무로역 동대문역사문화공원역 지하철 4호선"/>
    <ItineraryStop title="東大門（동대문）購物" detail="apM PLACE 本館由東大門歷史文化公園站 14 號出口方向前往；dundun、DOOTA 與周邊商場依步行動線逛街。">
      <ItineraryPlaceCards ids={['dundun','apm','olive-young-doota','hyundai-city-outlet']}/>
      <p style={{fontSize:12,margin:'10px 0 0',lineHeight:1.7}}>其他已收藏店家：LOWKET、BEIDELLI、LOE、HETRAS、CHAAKAN。</p>
    </ItineraryStop>
    <ItineraryStop time="晚餐" title="孔陵一隻雞（공릉닭한마리）" detail="東大門雞一條街用餐；店家圖片小卡。">
      <ItineraryPlaceCards ids={['gongneung']}/>
    </ItineraryStop>
    <InlineRoute label="🚶 步行" route="孔陵一隻雞 → 鐘路五街站 5 號出口" query="공릉닭한마리 종로5가역 5번출구"/>
    <InlineRoute label="🔵 地鐵 1 號線" route="鐘路五街站 → 首爾站（4站）" query="종로5가역 서울역 지하철 1호선"/>
    <InlineRoute label="🟣 AREX 普通列車" route="首爾站 → 弘大入口站（2站）" query="서울역 홍대입구역 공항철도"/>
    <ItineraryStop title="返回住宿" detail="弘大入口站 9 號出口方向步行返回住宿。"/>
  </ItineraryScheduleShell>;
}

function DayFiveSchedule() {
  const marketPlaces=places.filter(place=>place.area==='望遠市場'&&place.category==='food'&&place.id!=='mangwon-market');
  return <ItineraryScheduleShell>
    <ItineraryStop time="12:00" title="住宿退房、倒垃圾並寄放行李" detail="完成退房清單後，前往弘大入口站寄放行李。"><div style={{lineHeight:1.7}}><p style={{margin:"0 0 6px"}}><strong>優先：</strong>確認弘大入口站內是否有足夠且尺寸合適的行李置物櫃。</p><p style={{margin:0}}><strong>備案：</strong>若置物櫃已滿或尺寸不足，前往 MONEY BOX 延南洞店（弘大入口站 3 號出口）寄放行李。</p></div></ItineraryStop>
    <InlineRoute label="🟢 地鐵 2 號線" route="弘大入口站 → 合井站（1站）" query="홍대입구역 합정역 지하철 2호선"/>
    <InlineRoute label="🟤 轉乘地鐵 6 號線" route="合井站 → 望遠站（1站）" query="합정역 망원역 지하철 6호선"/>
    <ItineraryStop time="12:30" title="望遠市場（망원시장）" detail="望遠站 2 號出口｜出站步行前往市場；市場小吃、自由逛街、購物。">
      <div className="choice-grid">{marketPlaces.map(place=><StoreChoice key={place.id} place={place}/>)}</div>
    </ItineraryStop>
    <InlineRoute label="🟤 地鐵 6 號線" route="望遠站 → 合井站（1站）" query="망원역 합정역 지하철 6호선"/>
    <InlineRoute label="🟢 轉乘地鐵 2 號線" route="合井站 → 弘大入口站（1站）" query="합정역 홍대입구역 지하철 2호선"/>
    <ItineraryStop time="15:45" title="抵達弘大入口站、領取行李" detail="前往原寄放地點（地鐵置物櫃或 MONEY BOX 延南洞店）領取行李，再前往 AREX 機場鐵路月台。"/>
    <InlineRoute label="🟣 AREX 普通列車" route="弘大入口站 → 仁川機場 T1（直達，約 52～55 分鐘）" query="홍대입구역 인천공항1터미널역 공항철도"/>
    <ItineraryStop time="約 17:00–17:15" title="抵達仁川機場 T1" detail="辦理長榮航空報到、行李托運、出境及退稅。距離 19:45 起飛約 2 小時 30 分鐘至 2 小時 45 分鐘。"/>
    <ItineraryStop time="19:45" title="長榮 BR159 起飛返台" detail="仁川機場 T1 → 桃園機場，預計 21:40 抵達。"/>
  </ItineraryScheduleShell>;
}

function ItineraryPage() {
  const [selected,setSelected]=useState(0);
  const day=dayPlans[selected];
  return <>
    <PageHeading eyebrow="DAY BY DAY" title="每日行程" description="依日期查看每天安排；美食與購物店家圖片小卡直接放在每日行程中，地鐵路線穿插在目的地之間。"/>
    <div className="itinerary-tabs">{dayPlans.map((d,i)=><button key={d.date} className={selected===i?'day-tab selected':'day-tab'} onClick={()=>setSelected(i)}><small>DAY 0{i+1}</small><strong>{d.date}</strong><span>週{d.weekday}</span></button>)}</div>
    <section className="day-intro"><span className="eyebrow">DAY 0{selected+1} / {day.date} · 2026</span><h2>{day.title}</h2><p>{day.summary}</p><span className="draft-note">{day.focus}</span></section>
    {selected===0&&<div className="arrival-strip"><div><span className="eyebrow">AIRPORT TRANSFER</span><strong>仁川機場 → 弘大入口站</strong><p>AREX 普通列車（各站停靠）搭乘方式與路線教學。</p></div><a href="http://xhslink.com/o/1FRCB4RfVuW" target="_blank" rel="noreferrer">查看 AREX 搭乘教學 <ExternalLink size={13}/></a></div>}
    {selected===4&&<div className="arrival-strip"><div><span className="eyebrow">AIRPORT TRANSFER</span><strong>弘大入口站 → 仁川機場</strong><p>AREX 普通列車（各站停靠）搭乘方式與路線教學。</p></div><a href="http://xhslink.com/o/6kdmOrX6WKy" target="_blank" rel="noreferrer">查看弘大到機場教學 <ExternalLink size={13}/></a></div>}
    {selected===4&&<details className="checkout-checklist"><summary><span><strong>退房前清單</strong><small>點擊查看</small></span><ChevronDown size={18}/></summary><ul><li>清洗用過的餐具。</li><li>清理垃圾並分類回收（未清理或嚴重髒污將收取 50,000 韓元清潔費）。</li><li>關閉電視、電熱毯等電器，並將電視遙控器放回原位。</li><li>確認房門已上鎖。</li><li>遺留大型物品（例如行李箱）將收取處理費用；設施或物品如有損壞、遺失或故障，可能需要賠償維修或更換費用（即使退房後才發現也一樣），請在退房前告知住宿方。</li></ul></details>}
    {selected===0&&<section className="notice-card"><div className="notice-icon"><House size={18}/></div><div style={{flex:1,minWidth:0}}><div className="eyebrow">ACCOMMODATION</div><h2 style={{fontSize:20,margin:"8px 0"}}>入住指南（弘大入口 9 號出口）</h2><p>13:00 後才可提前寄放行李｜16:00 入住｜12/25 12:00 退房</p><a className="outline-link" style={{marginTop:12,borderRadius:10,background:"#fff"}} href="https://kkreaboy-a11y.github.io/hongdaestuido/notime/" target="_blank" rel="noreferrer">查看入住指南 <ExternalLink size={14}/></a></div></section>}
    {selected===0?<DayOneSchedule/>:selected===1?<DayTwoSchedule/>:selected===2?<DayThreeSchedule/>:selected===3?<DayFourSchedule/>:<DayFiveSchedule/>}
  </>;
}

function DataGrade({grade}:{grade:Grade}) {
  return <span className={'data-grade grade-'+(grade==='N'?'b':grade)} title={gradeText[grade]}>{grade} · {gradeText[grade]}</span>;
}
function BilingualItems({items}:{items:AuditItem[]}) {
  const rows=items.flatMap((item,index)=>[
    ...(item.section&&(index===0||items[index-1].section!==item.section)?[<tr className="menu-section-row" key={'section-'+index}><th colSpan={3} scope="rowgroup">{item.section}</th></tr>]:[]),
    <tr key={item.ko+'-'+index}>
      <td lang="ko">{item.ko}</td>
      <td><div className="menu-item-names"><strong className="menu-item-title">{item.name}</strong>{item.description&&<small className="menu-item-description">{item.description}</small>}</div></td>
      <td className="menu-item-price">{item.price}</td>
    </tr>
  ]);
  return <div className="store-table-wrap"><table className="store-data-table"><thead><tr><th scope="col">韓文名稱</th><th scope="col">中文名稱</th><th scope="col" className="menu-item-price">價格</th></tr></thead><tbody>{rows}</tbody></table></div>;
}
function CardPhoto({place,detail=false}:{place:Place;detail?:boolean}) {
  const audit=storeAudit[place.id];
  const src=detail?(place.storeImage||place.image||place.itineraryImage):(place.itineraryImage||place.image||place.storeImage);
  if(audit?.photo.show===false||!src)return <div className="photo-pending" role="img" aria-label={place.name+'照片待補'}><Camera size={24}/><span>實際分店照片待補</span><small>未以其他分店照片替代</small></div>;
  return <Photo src={src} name={place.name}/>;
}
function missingStoreAudit(place:Place): import('./data/storeAudit').StoreAudit {
  return {reviewedAt:'尚未核實',verifiedAt:null,overallGrade:'C',corrections:{},photo:{show:true,grade:'C',confirmed:false,label:'照片待核實',url:place.storeImage||place.itineraryImage||'',sourceUrl:'',networkStatus:'尚未核實'},schedule:{days:Array(7).fill('尚未核實'),grade:'C',closed:'尚未核實',breakTime:'尚未核實',lastOrder:'尚未核實',reference:place.hours||'',notice:'原收藏資訊僅供參考。'},menu:(place.menu||[]).map(m=>({ko:m.ko||'韓文待核實',name:m.name,price:m.price+'（待核實）',grade:'C'})),menuGrade:'C',menuNote:'原收藏參考菜單',priceDate:place.menuUpdated||'尚未核實',products:[],recommendations:[],addressGrade:'C',notes:[],sources:[],pending:['完整資料查證']};
}
function PlaceCard({place}:{place:Place}) {
  const [copied,setCopied]=useState(false);
  const audit=storeAudit[place.id] ?? missingStoreAudit(place);
  const copy=async()=>{const text=place.address||place.ko;try{await navigator.clipboard.writeText(text);setCopied(true);window.setTimeout(()=>setCopied(false),1600);}catch{window.prompt('複製韓文地址／店名',text);}};
  const rows=audit.menu.length?audit.menu:audit.products;
  const isMenu=place.category==='food'&&place.id!=='mangwon-market';
  return <article className="place-card" data-place-id={place.id}>
    <div className={'place-image '+(place.category==='food'?'food-photo':'shop-photo')}><CardPhoto place={place} detail/></div>
    <div className="store-photo-caption">{audit.photo.label}{audit.photo.sourceUrl&&<> · <a href={audit.photo.sourceUrl} target="_blank" rel="noreferrer">照片來源</a></>}</div>
    <div className="place-card-body">
      <div className="place-card-top"><span className="place-area">{place.area}</span>{place.note&&<span className="place-tag">{place.note}</span>}</div>
      <h3>{place.name}</h3><p className="place-ko" lang="ko">{place.ko}</p>
      <div className="place-address"><span>韓文地址 {audit.userNaverVerified&&audit.addressGrade==='C'?<small>原收藏地址</small>:<DataGrade grade={audit.addressGrade}/>}</span><strong lang="ko">{place.address||'韓文地址尚未核實'}</strong></div>
      <section className="store-detail-section"><h4>營業時間及公休日 <DataGrade grade={audit.schedule.grade}/></h4>
        {audit.schedule.grade==='C'&&<p className="store-unverified">以下為未完成核實的參考；「尚未核實」不代表休息或全天營業。</p>}
        <dl className="store-weekly-hours">{['星期一','星期二','星期三','星期四','星期五','星期六','星期日'].map((day,i)=><div key={day}><dt>{day}</dt><dd>{audit.schedule.days[i]}</dd></div>)}</dl>
        <dl className="store-hour-notes"><div><dt>固定公休</dt><dd>{audit.schedule.closed}</dd></div><div><dt>午休</dt><dd>{audit.schedule.breakTime}</dd></div><div><dt>最後點餐</dt><dd>{audit.schedule.lastOrder}</dd></div></dl>
        {!audit.userNaverVerified&&audit.schedule.reference&&<details className="store-legacy"><summary>原收藏營業資訊（保留參考）</summary><p>{audit.schedule.reference}</p></details>}
        <p className="store-source-note">{audit.schedule.notice}</p>
      </section>
      <section className="store-detail-section"><h4>店家介紹</h4><p className="place-desc">{place.description}</p></section>
      <section className="store-detail-section"><h4>{isMenu?'菜單／메뉴':'商品與服務／상품·서비스'} <DataGrade grade={audit.menu.length?audit.menuGrade:'C'}/></h4>
        <p className="store-source-note">{isMenu?audit.menuNote:'商品類別與代表品項分開核實；門市現貨、規格及促銷以現場為準。'}</p>
        {rows.length?<BilingualItems items={rows}/>:<p className="price-note">{isMenu?'韓文原始菜單、中文翻譯及價格待確認':'商品名稱、類別及代表商品尚未核實；依現場標價'}</p>}
        <p className="store-source-note">{isMenu?audit.priceDate:'代表性商品：尚未取得完整可靠分店清單。參考價：依現場標價。'}</p>
      </section>
      <section className="store-detail-section"><h4>推薦品項／추천 후보</h4>
        {audit.recommendations.length?audit.recommendations.map((item,i)=><div className="store-recommendation" key={item.ko+'-'+i}><strong lang="ko">{item.ko}</strong><span>{item.name} · {item.price}</span><DataGrade grade={item.grade}/><p>{item.reason}</p>{item.sourceUrl&&<a href={item.sourceUrl} target="_blank" rel="noreferrer">品項參考來源 <ExternalLink size={12}/></a>}</div>):<p className="store-unverified">推薦品項、理由及價格尚未取得可靠資料。</p>}
        {!audit.userNaverVerified&&place.mustOrder&&<details className="store-legacy"><summary>原收藏推薦（尚待逐項核實）</summary><p lang="ko">{place.mustOrderKo||'韓文推薦原文待確認'}</p><p>{place.mustOrder}</p></details>}
      </section>
      <section className="store-detail-section store-sources"><h4>資料來源及查證日期</h4><p className="store-source-note">{audit.userNaverVerified?'本店已提供的營業／菜單資料由使用者於 NAVER 地圖核實；未提供的欄位不代表已核實。':'A：官方資料確認；B：可靠公開資料交叉確認；C：尚未完成可靠核實。來源的等級僅適用於列明的支持範圍。'}</p>
        <p>最近檢視：<time dateTime={audit.reviewedAt}>{audit.reviewedAt}</time><br/>{audit.userNaverVerified?'NAVER 地圖核實日期：':'部分 A／B 欄位最後查證：'}{audit.verifiedAt||'尚未取得可靠核實'}<br/>整店狀態：<DataGrade grade={audit.overallGrade}/></p>
        <ul>{audit.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} <ExternalLink size={12}/></a><DataGrade grade={source.grade}/><p>{source.scope}</p><small>檢視日 {source.reviewedAt}</small></li>)}</ul>
        {!audit.sources.length&&<p className="store-unverified">可靠資料來源待補。</p>}
        {audit.notes.map(note=><p className="store-unverified" key={note}>{note}</p>)}
        {audit.pending.length>0&&<details className="store-pending"><summary>尚待查證 {audit.pending.length} 項</summary><ul>{audit.pending.map(field=><li key={field}>{field}</li>)}</ul></details>}
      </section>
      {place.taxRefund&&<details className="place-storage"><summary>退稅資訊（原收藏參考，資格及當期規定待核實）</summary><p>{place.taxRefund}</p><p>韓文詢問：즉시 택스리펀 되나요?（可以現場即時退稅嗎？）</p></details>}
      {place.storage&&<details className="place-storage"><summary>行李寄存舊價格（尚待核實）</summary><p>{place.storage}</p></details>}
      <div className="place-actions"><button onClick={copy} className="text-action"><Copy size={14}/>{copied?'已複製':place.address?'複製韓文地址':'複製韓文店名'}</button><a href={naverSearch(place.address||place.ko)} target="_blank" rel="noreferrer" className="text-action">NAVER 地圖 <ArrowUpRight size={14}/></a></div>
    </div>
  </article>;
}

function PlacesPage() {
  const [params,setParams]=useSearchParams();
  const [query,setQuery]=useState('');
  const area=params.get('area')||'全部';
  const category=params.get('category')||'all';
  const placeId=params.get('place');
  const filtered=useMemo(()=>places.filter(p=>(!placeId||p.id===placeId)&&(area==='全部'||p.area===area)&&(category==='all'||p.category===category)&&(!query||[p.name,p.ko,p.description].join(' ').toLowerCase().includes(query.toLowerCase()))),[area,category,query,placeId]);
  const setArea=(v:string)=>{const next=new URLSearchParams(params);next.delete('place');if(v==='全部')next.delete('area');else next.set('area',v);setParams(next);};
  const setCategory=(v:string)=>{const next=new URLSearchParams(params);next.delete('place');if(v==='all')next.delete('category');else next.set('category',v);setParams(next);};
  return <>
    <PageHeading eyebrow="PLACES & STORES" title="店家" description="依地區整理已收藏的美食、購物與旅遊服務；價格資訊會標示查證狀態。"/>
    <div className="place-tools"><label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋店名、韓文名稱"/></label><div className="filter-row"><button className={category==='all'?'filter-pill active':'filter-pill'} onClick={()=>setCategory('all')}>全部</button><button className={category==='food'?'filter-pill active':'filter-pill'} onClick={()=>setCategory('food')}><Utensils size={13}/> 美食</button><button className={category==='shopping'?'filter-pill active':'filter-pill'} onClick={()=>setCategory('shopping')}><ShoppingBag size={13}/> 購物</button><button className={category==='service'?'filter-pill active':'filter-pill'} onClick={()=>setCategory('service')}>服務</button></div></div>
    <div className="area-filter">{areaNames.map(a=><button key={a} className={area===a?'area-chip active':'area-chip'} onClick={()=>setArea(a)}>{a}</button>)}</div>
    {placeId&&<button className="filter-pill" onClick={()=>{const next=new URLSearchParams(params);next.delete('place');setParams(next);}}>返回此區全部店家</button>}<div className="places-result-head"><span>{area==='全部'?'全部地區':area}</span><strong>{filtered.length} 間店家</strong></div>
    <div className="places-grid" key={JSON.stringify([area,category,placeId])}>{filtered.map(p=><PlaceCard key={p.id} place={p}/>)}</div>{filtered.length===0&&<div className="empty-panel compact-empty"><p>此篩選條件沒有符合的店家。</p></div>}
    <section className="map-section"><div><span className="eyebrow">NAVER MAP</span><h2>地區地圖與逛街動線</h2><p>先用 NAVER 地圖查看該區收藏店家。完整地圖標記、推薦出口及步行順序，需逐店核對地址與座標後才會標示，避免提供錯誤路線。</p></div><a className="outline-link" href={naverSearch(area==='全部'?'서울 맛집 쇼핑':area+' 서울')} target="_blank" rel="noreferrer">開啟 NAVER 地圖 <ExternalLink size={14}/></a></section>
  </>;
}

function TransportPage() {
  const [transportParams]=useSearchParams();
  const [tab,setTab]=useState<'airport'|'climate'>(transportParams.get('tab')==='climate'?'climate':'airport');
  const [direction,setDirection]=useState<'arrival'|'return'>('arrival');
  return <>
    <PageHeading eyebrow="GETTING AROUND" title="交通指南" description="機場交通・氣候同行卡充值。交通資訊不顯示車資。"/>
    <div className="transport-tabs"><button className={tab==='airport'?'transport-tab active':'transport-tab'} onClick={()=>setTab('airport')}><Plane size={16}/>機場交通</button><button className={tab==='climate'?'transport-tab active':'transport-tab'} onClick={()=>setTab('climate')}><CreditCard size={16}/>氣候卡充值</button></div>
    {tab==='airport'&&<><div className="direction-switch"><button className={direction==='arrival'?'selected':''} onClick={()=>setDirection('arrival')}>去程・抵達韓國</button><button className={direction==='return'?'selected':''} onClick={()=>setDirection('return')}>回程・返回台灣</button></div>
      <section className="transport-route-card"><span className="eyebrow">AIRPORT RAILROAD / AREX</span><div className="route-stations"><div><strong>{direction==='arrival'?'仁川機場':'弘大入口站'}</strong><span>{direction==='arrival'?'ICN':'홍대입구역'}</span></div><ArrowRight size={22}/><div><strong>{direction==='arrival'?'弘大入口站':'仁川機場'}</strong><span>{direction==='arrival'?'홍대입구역':'ICN'}</span></div></div><div className="route-line"><span>AREX 機場鐵路普通列車</span><small>實際搭乘方向以車站電子看板為準</small></div></section>
      <div className="step-list">{(direction==='arrival'?[
        ['01','抵達仁川機場','入境、領取行李。'],['02','尋找 Airport Railroad 指標','前往機場鐵路乘車處。'],['03','搭乘 AREX 普通列車','往首爾站方向，搭乘前確認列車種類。'],['04','弘大入口站下車','홍대입구역。'],['05','3 號出口出站','前往 Money Box 延南店及住宿寄放行李。']
      ]:[
        ['01','前往弘大入口站','預留從住宿前往車站及搬運行李時間。'],['02','搭乘 AREX 普通列車','往仁川機場方向，確認列車終點。'],['03','仁川機場下車','確認 BR159 航班所在航廈。'],['04','辦理登機及托運','19:45 BR159 起飛。']
      ]).map(([n,title,desc])=><div className="step-row" key={n}><span>{n}</span><div><strong>{title}</strong><p>{desc}</p></div></div>)}</div>
      <a className="tutorial-link" href={direction==='arrival'?'http://xhslink.com/o/1FRCB4RfVuW':'http://xhslink.com/o/6kdmOrX6WKy'} target="_blank" rel="noreferrer"><div className="tutorial-icon"><TrainFront size={19}/></div><div><strong>{direction==='arrival'?'仁川機場 → 弘大':'弘大 → 仁川機場'}｜小紅書搭乘教學</strong><span>點擊開啟你提供的 AREX 教學連結</span></div><ExternalLink size={16}/></a>
      <a className="naver-link" href={naverSearch(direction==='arrival'?'홍대입구역 3번출구':'홍대입구역 공항철도')} target="_blank" rel="noreferrer">開啟 NAVER Map <ArrowUpRight size={14}/></a>
    </>}
    {tab==='climate'&&<section className="climate-card"><div className="climate-kicker">CLIMATE CARD / 기후동행카드</div><h2>氣候同行卡充值</h2><p className="climate-sub">購買實體卡與車站充值注意事項</p><div className="climate-price"><span>便利商店購買實體卡</span><strong>₩3,000 <small>／張</small></strong></div><div className="warning-box"><AlertTriangle size={19}/><div><strong>弘大入口站充值注意</strong><p>依你提供的現場資訊：弘大只有 1、2、8、9 號出口方向可進站充值。進站後尋找交通卡充值機。</p></div></div><div className="exit-grid">{[1,2,8,9].map(n=><div key={n}><strong>{n}</strong><span>號出口</span></div>)}</div><figure className="kiosk-photo"><img src={photoUrl('/images/climate-card-kiosk.jpg')} width={1206} height={1483} alt="氣候同行卡充值機實拍照片"/><figcaption>氣候卡充值機實拍照片</figcaption></figure><p className="climate-note">充值前先確認購買的卡片類型及可使用範圍；不同卡種及設備操作可能不同。</p></section>}
  </>;
}

function FlightsPage() {
  return <><PageHeading eyebrow="FLIGHT DETAILS" title="航班行程" description="去程與回程資訊集中查看。"/><FlightCard/><div className="flight-extra-grid"><div><span>航空公司</span><strong>長榮航空 EVA Air</strong></div><div><span>出發機場</span><strong>台北桃園 TPE</strong></div><div><span>抵達機場</span><strong>首爾仁川 ICN</strong></div></div><section className="notice-card" style={{background:"#fff",padding:"18px",display:"block"}}><h2 style={{fontSize:"20px",margin:"0 0 16px"}}>行李額度</h2><div><strong style={{fontSize:"18px"}}>手提行李</strong><p style={{fontSize:"16px",lineHeight:1.75}}>每人 1 件行李，每件 7 kg。<br/>每件行李尺寸（長 × 寬 × 高）不得超過 56 × 36 × 23 公分。</p></div><hr style={{border:0,borderTop:"1px solid #e2e1e7",margin:"16px 0"}}/><div><strong style={{fontSize:"18px"}}>託運行李</strong><p style={{fontSize:"16px",lineHeight:1.75}}>每人 1 件行李，每件 23 kg。</p></div></section></>;
}

type PackingItem = { id: string; group: string; label: string; checked: boolean; };

const defaultPacking = [
  {id:'passport',group:'重要證件',label:'護照'},{id:'cash-krw',group:'重要證件',label:'韓幣'},{id:'cash-twd',group:'重要證件',label:'台幣'},{id:'card',group:'重要證件',label:'信用卡'},
  {id:'charger',group:'電子用品',label:'充電器'},{id:'powerbank',group:'電子用品',label:'行動電源'},{id:'adapter',group:'電子用品',label:'轉換插頭'},{id:'phone',group:'電子用品',label:'手機／網卡或 eSIM'},
  {id:'skincare',group:'保養與化妝',label:'保養品'},{id:'makeup',group:'保養與化妝',label:'化妝品'},
  {id:'toothpaste',group:'盥洗用品',label:'牙膏'},{id:'toothbrush',group:'盥洗用品',label:'牙刷'},{id:'face-wash',group:'盥洗用品',label:'洗面乳'},{id:'comb',group:'盥洗用品',label:'梳子'},{id:'contacts',group:'盥洗用品',label:'隱形眼鏡'},
  {id:'coat',group:'冬季衣物',label:'冬天外套'},{id:'pants',group:'冬季衣物',label:'褲子'},{id:'underwear',group:'冬季衣物',label:'內衣褲'},{id:'socks',group:'冬季衣物',label:'襪子'},{id:'pajamas',group:'冬季衣物',label:'睡衣'},{id:'scarf',group:'冬季衣物',label:'圍巾'},{id:'gloves',group:'冬季衣物',label:'手套'},{id:'beanie',group:'冬季衣物',label:'毛帽'},
  {id:'medicine',group:'其他用品',label:'個人常備藥品'},{id:'tissues',group:'其他用品',label:'面紙／濕紙巾'}
];

function PackingPage() {
  const [items,setItems]=useState<PackingItem[]>(()=>{try{const v=localStorage.getItem('travel-collection-packing');const saved=v?JSON.parse(v) as PackingItem[]:[];const savedIds=new Set(saved.map(x=>x.id));return [...saved,...defaultPacking.filter(x=>!savedIds.has(x.id)).map(x=>({...x,checked:false}))];}catch{return defaultPacking.map(x=>({...x,checked:false}));}});
  const [newItem,setNewItem]=useState('');
  useEffect(()=>{localStorage.setItem('travel-collection-packing',JSON.stringify(items));},[items]);
  const groups=Array.from(new Set(items.map(x=>x.group)));
  const checked=items.filter(x=>x.checked).length;
  const add=()=>{if(!newItem.trim())return;setItems(prev=>[...prev,{id:'custom-'+Date.now(),group:'自訂項目',label:newItem.trim(),checked:false}]);setNewItem('');};
  return <><PageHeading eyebrow="TRAVEL CHECKLIST" title="出發行李檢查" description="出發前逐項確認；想到新的物品，可以直接新增。"/><div className="packing-progress"><div><strong>{checked} / {items.length}</strong><span>項已完成</span></div><div className="progress-track"><span style={{width:(items.length?checked/items.length*100:0)+'%'}}/></div></div>
    {groups.map(group=><section className="packing-group" key={group}><h2>{group}</h2><div className="packing-items">{items.filter(x=>x.group===group).map(x=><label className={x.checked?'packing-item checked':'packing-item'} key={x.id}><input type="checkbox" checked={x.checked} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,checked:e.target.checked}:y))}/><span className="custom-check"><Check size={13}/></span><span>{x.label}</span>{x.id.startsWith('custom-')&&<button type="button" onClick={e=>{e.preventDefault();setItems(prev=>prev.filter(y=>y.id!==x.id));}} aria-label="刪除項目"><X size={14}/></button>}</label>)}</div></section>)}
<section className="accommodation-provided"><div className="accommodation-heading"><span className="eyebrow">ACCOMMODATION</span><strong>住宿提供用品・免攜帶</strong></div><div className="accommodation-items"><div><strong>洗髮精</strong><span>住宿有提供</span></div><div><strong>沐浴乳</strong><span>住宿有提供</span></div><div><strong>護髮素</strong><span>住宿有提供</span></div><div><strong>洗手乳</strong><span>住宿有提供</span></div><div><strong>衛生紙</strong><span>住宿有提供</span></div><div><strong>吹風機</strong><span>住宿有提供</span></div><div><strong>電熱水壺</strong><span>住宿有提供</span></div><div><strong>電磁爐</strong><span>住宿有提供</span></div><div className="accommodation-towel"><strong>浴巾與毛巾</strong><span>每人 1 條浴巾，另提供 2 條小毛巾</span></div></div></section><section className="accommodation-facilities"><div className="accommodation-heading"><span className="eyebrow">ROOM FACILITIES</span><strong>住宿家電設施</strong></div><div className="facility-grid"><div><strong>洗衣機（含烘乾）</strong></div><div><strong>電視</strong></div><div><strong>空調</strong></div><div><strong>取暖設備</strong></div><div><strong>電熱毯</strong></div><div><strong>冰箱</strong></div></div></section>
    <div className="add-item-row"><input value={newItem} onChange={e=>setNewItem(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="新增自己想到的物品"/><button onClick={add} disabled={!newItem.trim()}><Plus size={16}/> 新增</button></div>
    <p className="packing-note"><AlertTriangle size={15}/> 下雪時，依照個人習慣及天氣狀況準備保暖用品。勾選狀態目前保存在這台裝置。</p>
  </>;
}

function PhotosPage() {
  return <><PageHeading eyebrow="PHOTO NOTES" title="照片收藏" description="集中保存這趟旅行的店家照片、參考圖片與備忘。"/><div className="photo-note-panel"><Camera size={28}/><h2>旅行照片整理區</h2><p>這裡預留照片與文字說明的位置。正式照片上傳與跨裝置同步，需要完成 Supabase Storage 設定後啟用。</p></div></>;
}

function AdminPage() {
  const exportData=()=>{const data={trip:{title:'Seoul 2026',start:'2026-12-21',end:'2026-12-25'},days:dayPlans,places,storeAudit};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='seoul-2026-travel-data.json';a.click();URL.revokeObjectURL(url);};
  return <><PageHeading eyebrow="OWNER WORKSPACE" title="管理後台" description="管理者統一維護旅行專案；同行者只讀取已發布內容。"/><section className="admin-status-card"><div className="admin-status-icon"><ShieldCheck size={22}/></div><div><h2>{isSupabaseConfigured?'Supabase 已設定':'尚未連接 Supabase'}</h2><p>{isSupabaseConfigured?'資料庫連線設定已提供；登入及權限流程仍需完成驗證。':'目前正式網站尚未設定 Supabase URL 與 anon key，因此新增、修改、刪除及跨裝置同步尚未啟用。'}</p></div><span className="status-pill">{isSupabaseConfigured?'待驗證':'待設定'}</span></section><div className="admin-actions"><button onClick={exportData}><Download size={16}/> 匯出目前旅行資料</button><button disabled><Camera size={16}/> 照片備份（待啟用）</button><button disabled><Copy size={16}/> 複製旅行專案（待啟用）</button></div><div className="security-note"><ShieldCheck size={17}/><p>同行者不需要登入；管理者登入與資料修改必須由 Supabase Auth 及資料表 RLS 控制。未完成後端設定前，這個版本先作為可瀏覽的網站預覽，不會假裝已具備多人同步管理功能。</p></div></>;
}

export default function App() {
  return <div className="app-shell"><Sidebar/><MobileHeader/><main className="main-content"><div className="content-wrap"><Routes>
    <Route path="/" element={<HomePage/>}/><Route path="/itinerary" element={<ItineraryPage/>}/><Route path="/places" element={<PlacesPage/>}/><Route path="/transport" element={<TransportPage/>}/><Route path="/flights" element={<FlightsPage/>}/><Route path="/packing" element={<PackingPage/>}/><Route path="/photos" element={<PhotosPage/>}/><Route path="/admin" element={<AdminPage/>}/><Route path="*" element={<HomePage/>}/>
  </Routes><SiteFooter/></div></main><MobileNav/></div>;
}
