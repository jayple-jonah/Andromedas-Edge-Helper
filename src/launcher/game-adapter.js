/* Game-specific search adapter, called by the common shell. */
(()=>{const g=globalThis.HELPER_GAME;if(!g||g.id!=='andromedas-edge')throw Error('Game adapter mismatch');globalThis.BGH_GAME_ADAPTER=Object.freeze({gameId:g.id,findNative:q=>globalThis.AE_NATIVE_RECALL_SEARCH?.find(q)||[]});})();
