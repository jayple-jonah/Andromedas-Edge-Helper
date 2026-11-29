/* 안드로메다 엣지 전용 설정. 공통 런처는 이 파일의 규칙 ID와 콘텐츠만 사용합니다. */
(()=>{
const manifest=Object.freeze({
setup:['공용 준비','準','setup','board-main-01.webp'],personal:['개인 준비','人','personal','station-01.webp'],play:['게임 진행','▶','play','concept-ship-types.webp'],turn:['개요','≡','turn'],launch:['발사','↑','launch','region-first-launch.webp'],recall:['회수','↩','recall','concept-science-activation.webp'],free:['자유 행동','✦','free'],end:['게임 종료','⚑','end'],region:['지역','◎','B04-03','concept-planet.webp'],ship:['함선','▲','B10-01','ship-concept-fighter.webp'],module:['모듈','▦','B11-01','module-concept-main.webp'],development:['개발시설','▥','B12-01','city-01.webp'],progress:['진보 트랙','↗','B13-01','concept-track-science.webp'],eventtrack:['이벤트 트랙','◉','B14-01','concept-track-event.webp'],battle:['전투','⚔','B15-01','dice-player-01.webp'],factions:['세력','◇','appendix-factions','appendix-faction-01.webp'],unity:['연합지휘관','✧','appendix-unity','appendix-commander-01.webp'],raiders:['약탈자','✹','appendix-raiders','raider-standees-01.webp'],events:['이벤트 카드','◈','appendix-events','appendix-event-01.webp'],modules:['모듈 도감','▧','appendix-modules','appendix-module-01.webp'],tactics:['전술 카드','▤','appendix-tactics','appendix-tactics-01.webp'],icons:['아이콘','✳','icons'],components:['구성물','▣','components','transport-01.webp'],terms:['용어','가','terms'],settings:['설정','⚙','settings'],faq:['FAQ','?','faq']
});

const WIDGET_TYPES=Object.freeze({
 setup:{name:'게임 준비',note:'공용 준비 · 개인 준비',rows:[['공용 준비','setup'],['개인 준비','personal'],['게임 설정','settings']]},
 common:{name:'공용 준비 목록',note:'세부 절차·확장 규칙은 각 항목에서 확인',rows:[['메인 보드','B02-01'],['이벤트 보드','B02-02'],['폐기장','B02-03'],['게임 길이','B02-07'],['시작 지역','B02-04'],['위성 토큰','B02-05'],['시작 약탈자','B02-06'],['모듈 시장','B02-08'],['발전 트랙','B02-09'],['공용 공급처','B02-10'],['전체 준비','setup']]},
 personal:{name:'개인 준비 목록',note:'개인 준비 순서',rows:[['개인 구성물','B03-01'],['정거장 준비','B03-02'],['진영 선택 및 자원','B03-03'],['함선 업그레이드','B03-04'],['발전 트랙','B03-05'],['지도자 배치','B03-06'],['선 플레이어 결정','B03-07'],['전체 개인 준비','personal']]},
 play:{name:'게임 진행',note:'발사 또는 회수 중 하나 선택',rows:[['턴 개요','turn'],['발사','launch'],['회수','recall'],['자유 행동','free'],['종료','end']]},
 recall:{name:'회수 순서',note:'회수의 세 단계',rows:[['1. 모듈 활성화','B08-01'],['2. 모든 함선 회수','B08-02'],['3. 사용한 에너지 제거','B08-03'],['전체 회수 및 예외','recall']]},
 concepts:{name:'중요 개념',note:'규칙 바로가기',rows:[['지역','B04-03'],['함선','B10-01'],['모듈','B11-01'],['개발시설','B12-01'],['진보 트랙','B13-01'],['이벤트 트랙','B14-01'],['전투','B15-01']]}
});

const defaults={pages:[{id:'p1',name:'게임 준비 및 진행',items:['setup','personal','turn','launch','recall','free','end','f-concepts']},{id:'p2',name:'도감 및 참고',items:['f-appendix','icons','components','faq']}],folders:[{id:'f-concepts',name:'중요 개념',items:['region','ship','module','development','progress','eventtrack','battle']},{id:'f-appendix',name:'부록',items:['factions','unity','raiders','events','modules','tactics']}],dock:['play','terms','battle','settings'],names:{}};
 globalThis.HELPER_GAME=Object.freeze({id:'andromedas-edge',title:'안드로메다 엣지',version:'시험판 11',storageKey:'ae.launcher.preview.v1',ruleBase:'./index.html',search:{route:'terms',selector:'#termSearch'},navigation:{readySelector:'#main',defaultRoute:'play'},assetBase:'/components/',manifest,widgetTypes:WIDGET_TYPES,defaults});
})();
