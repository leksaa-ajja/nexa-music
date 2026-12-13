"use strict";
/**
 * Project: Nexa Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerRaw;
const discord_js_1 = require("discord.js");
function registerRaw(client) {
    client.on("raw", (payload) => {
        const type = payload.t;
        if (!type || ![discord_js_1.GatewayDispatchEvents.VoiceStateUpdate, discord_js_1.GatewayDispatchEvents.VoiceServerUpdate].includes(type)) {
            return;
        }
        client.riffy.updateVoiceState(payload);
    });
}
//# sourceMappingURL=raw.js.map