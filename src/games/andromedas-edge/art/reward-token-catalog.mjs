// Source-confirmed faces; quantities and hidden identities not inferred.
// Official rulebook part1 p3 xrefs 40,41,42,44,45; retail photo https://i0.wp.com/misutmeeple.com/wp-content/uploads/2025/06/andromedas_edge_fichas_bonificacion.jpg
export const tokenFaceCatalog=Object.freeze([
  {
    "id": "discovery-energy3",
    "label": "에너지 3개",
    "source": "p.3 xref42",
    "kind": "discovery"
  },
  {
    "id": "discovery-vp-event",
    "label": "2승점·이벤트 카드 문양",
    "source": "p.3 xref40",
    "kind": "discovery"
  },
  {
    "id": "discovery-module-warning",
    "label": "모듈·눈·경고 문양",
    "source": "p.3 xref41",
    "kind": "discovery"
  },
  {
    "id": "discovery-industry",
    "label": "산업 트랙 문양",
    "source": "Misut Meeple 실물 사진",
    "kind": "discovery"
  },
  {
    "id": "discovery-civilization",
    "label": "문명 트랙 문양",
    "source": "Misut Meeple 실물 사진",
    "kind": "discovery"
  },
  {
    "id": "supremacy-resources",
    "label": "나노카본·얼음·티타늄·에너지 문양",
    "source": "p.3 xref44",
    "kind": "supremacy"
  },
  {
    "id": "supremacy-card-flip",
    "label": "회색 카드 뒤집기 문양",
    "source": "p.3 xref45",
    "kind": "supremacy"
  },
  {
    "id": "supremacy-development",
    "label": "개발시설 문양",
    "source": "Misut Meeple 실물 사진",
    "kind": "supremacy"
  },
  {
    "id": "supremacy-development-refresh",
    "label": "개발시설 카드·회전 화살표 문양",
    "source": "Misut Meeple 실물 사진",
    "kind": "supremacy"
  }
].map(Object.freeze));
export const tokenFacesFor=asset=>tokenFaceCatalog.filter(f=>asset===f.kind+'-back');
export const tokenFaceArt=Object.freeze(Object.fromEntries(tokenFaceCatalog.map(f=>[f.id,{url:new URL('./reward-token-faces.svg',import.meta.url),symbol:f.id,width:40,height:40,master:'reward-token-front-v3',label:f.label,referenceOnly:true,detailPlane:true,detailFast:true,detailMax:512}])));
