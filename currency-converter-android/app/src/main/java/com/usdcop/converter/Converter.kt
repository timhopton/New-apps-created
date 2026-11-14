package com.usdcop.converter

import java.math.BigDecimal
import java.math.RoundingMode

/** Pure conversion and text helpers. Amounts are plain strings like "1234.56" (no grouping). */
object Converter {
    private const val MAX_INTEGER_DIGITS = 13
    const val USD_DECIMALS = 2
    const val COP_DECIMALS = 2

    /**
     * Cleans typed or pasted text into a plain decimal string.
     * A lone comma followed by at most two digits is read as a decimal point
     * (for keyboards that type "12,5"); any other comma is a thousands separator.
     */
    fun sanitize(input: String, maxDecimals: Int): String {
        var text = input.trim()
        if ('.' !in text && text.count { it == ',' } == 1 && text.length - text.indexOf(',') - 1 <= 2) {
            text = text.replace(',', '.')
        }
        val out = StringBuilder()
        var seenPoint = false
        var integerDigits = 0
        var decimals = 0
        for (c in text) {
            when {
                c.isAsciiDigit() && !seenPoint -> {
                    if (integerDigits < MAX_INTEGER_DIGITS) {
                        out.append(c)
                        integerDigits++
                    }
                }
                c.isAsciiDigit() -> {
                    if (decimals < maxDecimals) {
                        out.append(c)
                        decimals++
                    }
                }
                c == '.' && !seenPoint && maxDecimals > 0 -> {
                    if (integerDigits == 0) out.append('0')
                    out.append('.')
                    seenPoint = true
                }
            }
        }
        // Drop redundant leading zeros ("007" -> "7") but keep "0" and "0.5".
        var start = 0
        while (start < out.length - 1 && out[start] == '0' && out[start + 1] != '.') start++
        return out.substring(start)
    }

    private fun Char.isAsciiDigit() = this in '0'..'9'

    fun parse(amount: String): BigDecimal? = amount.trimEnd('.').toBigDecimalOrNull()

    /** Dollars to pesos, rounded to whole pesos. Empty in, empty out. */
    fun usdToCop(usd: String, copPerUsd: BigDecimal): String {
        val value = parse(usd) ?: return ""
        return value.multiply(copPerUsd).setScale(0, RoundingMode.HALF_UP).toPlainString()
    }

    /** Pesos to dollars, rounded to cents. Empty in, empty out. */
    fun copToUsd(cop: String, copPerUsd: BigDecimal): String {
        val value = parse(cop) ?: return ""
        return value.divide(copPerUsd, USD_DECIMALS, RoundingMode.HALF_UP).toPlainString()
    }

    /**
     * Adds thousands separators to a plain amount: "1234567.5" -> "1,234,567.5".
     * [originalToGrouped] has one entry per cursor position in [plain] (length + 1).
     */
    class Grouped(val text: String, val originalToGrouped: IntArray)

    fun group(plain: String): Grouped {
        val integerLength = plain.indexOf('.').let { if (it < 0) plain.length else it }
        val out = StringBuilder()
        val map = IntArray(plain.length + 1)
        for (i in plain.indices) {
            if (i in 1 until integerLength && (integerLength - i) % 3 == 0) out.append(',')
            map[i] = out.length
            out.append(plain[i])
        }
        map[plain.length] = out.length
        return Grouped(out.toString(), map)
    }

    fun formatGrouped(plain: String): String = group(plain).text
}
