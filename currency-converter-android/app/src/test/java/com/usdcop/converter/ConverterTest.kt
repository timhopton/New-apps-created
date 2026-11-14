package com.usdcop.converter

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.math.BigDecimal

class ConverterTest {
    private val rate = BigDecimal("4000")

    @Test
    fun sanitizeKeepsPlainNumbers() {
        assertEquals("1234.56", Converter.sanitize("1234.56", 2))
        assertEquals("1234.56", Converter.sanitize("1,234.567", 2))
        assertEquals("1000", Converter.sanitize("1,000", 2))
        assertEquals("1000000", Converter.sanitize("$1,000,000", 2))
        assertEquals("", Converter.sanitize("abc", 2))
    }

    @Test
    fun sanitizeReadsLoneCommaAsDecimalPoint() {
        assertEquals("12.", Converter.sanitize("12,", 2))
        assertEquals("12.5", Converter.sanitize("12,5", 2))
        assertEquals("12.50", Converter.sanitize("12,50", 2))
    }

    @Test
    fun sanitizeHandlesZerosAndPoints() {
        assertEquals("0.5", Converter.sanitize(".5", 2))
        assertEquals("7", Converter.sanitize("007", 2))
        assertEquals("0", Converter.sanitize("0", 2))
        assertEquals("0.05", Converter.sanitize("0.05", 2))
        assertEquals("1.23", Converter.sanitize("1.2.3", 2))
    }

    @Test
    fun convertsBothWays() {
        assertEquals("400000", Converter.usdToCop("100", rate))
        assertEquals("2000", Converter.usdToCop("0.5", rate))
        assertEquals("25.00", Converter.copToUsd("100000", rate))
        assertEquals("0.01", Converter.copToUsd("50", rate))
        assertEquals("328610", Converter.usdToCop("100", BigDecimal("3286.103569")))
        assertEquals("30.43", Converter.copToUsd("100000", BigDecimal("3286.103569")))
    }

    @Test
    fun emptyOrPartialInput() {
        assertEquals("", Converter.usdToCop("", rate))
        assertEquals("", Converter.copToUsd("", rate))
        assertEquals("48000", Converter.usdToCop("12.", rate))
    }

    @Test
    fun groupsThousands() {
        assertEquals("1,234,567.89", Converter.formatGrouped("1234567.89"))
        assertEquals("123", Converter.formatGrouped("123"))
        assertEquals("1,000", Converter.formatGrouped("1000"))
        assertEquals("0.5", Converter.formatGrouped("0.5"))
        assertEquals("", Converter.formatGrouped(""))
        // cursor positions in "1234.5" map onto "1,234.5"
        assertArrayEquals(intArrayOf(0, 2, 3, 4, 5, 6, 7), Converter.group("1234.5").originalToGrouped)
    }

    @Test
    fun parsesProviderResponses() {
        val erApi = """{"result":"success","base_code":"USD","rates":{"USD":1,"COP":3286.103569}}"""
        assertEquals(BigDecimal("3286.103569"), RateParser.parseErApi(erApi))
        val currencyApi = """{"date":"2026-11-13","usd":{"cop":3312.37053738,"eur":0.9}}"""
        assertEquals(BigDecimal("3312.37053738"), RateParser.parseCurrencyApi(currencyApi))
    }

    @Test
    fun rejectsBadProviderResponses() {
        assertThrows(Exception::class.java) { RateParser.parseErApi("""{"result":"error"}""") }
        assertThrows(Exception::class.java) { RateParser.parseErApi("""{"result":"success","rates":{"COP":0}}""") }
        assertThrows(Exception::class.java) { RateParser.parseCurrencyApi("<html>blocked</html>") }
    }
}
