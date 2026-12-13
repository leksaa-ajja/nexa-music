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
exports.convertTime = convertTime;
exports.convertNumber = convertNumber;
exports.chunk = chunk;
exports.convertHmsToMs = convertHmsToMs;
function convertTime(duration) {
    const totalSeconds = Math.floor(duration / 1000);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor((totalSeconds / 60) % 60);
    const hours = Math.floor(totalSeconds / 3600);
    if (duration < 3_600_000) {
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}
function convertNumber(value, decimalPlaces) {
    const precision = 10 ** decimalPlaces;
    const abbreviations = ["K", "M", "B", "T"];
    let output = value;
    for (let index = abbreviations.length - 1; index >= 0; index -= 1) {
        const size = 10 ** ((index + 1) * 3);
        if (size <= value) {
            let rounded = Math.round((value * precision) / size) / precision;
            if (rounded === 1000 && index < abbreviations.length - 1) {
                rounded = 1;
                index += 1;
            }
            output = `${rounded}${abbreviations[index]}`;
            break;
        }
    }
    return output;
}
function chunk(items, size) {
    const output = [];
    for (let index = 0; index < items.length; index += size) {
        output.push(items.slice(index, index + size));
    }
    return output;
}
function convertHmsToMs(hms) {
    const parts = hms.trim().replace(/[. -]/g, ":").split(":");
    let seconds = 0;
    let multiplier = 1;
    while (parts.length > 0) {
        const part = parts.pop();
        if (!part) {
            continue;
        }
        seconds += multiplier * Number.parseInt(part, 10);
        multiplier *= 60;
    }
    return seconds * 1000;
}
//# sourceMappingURL=convert.js.map