package com.usdcop.converter

import android.content.SharedPreferences
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.math.BigDecimal
import java.net.HttpURLConnection
import java.net.URL

data class RateInfo(
    val copPerUsd: BigDecimal,
    val fetchedAtMillis: Long,
    val source: String,
)

/** Turns the rate providers' JSON into a COP-per-USD rate. Throws if the response is unusable. */
object RateParser {
    /** https://open.er-api.com/v6/latest/USD */
    fun parseErApi(json: String): BigDecimal {
        val root = JSONObject(json)
        require(root.optString("result") == "success") { "provider reported failure" }
        return checked(root.getJSONObject("rates").get("COP").toString())
    }

    /** https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json */
    fun parseCurrencyApi(json: String): BigDecimal =
        checked(JSONObject(json).getJSONObject("usd").get("cop").toString())

    private fun checked(value: String): BigDecimal {
        val rate = BigDecimal(value)
        require(rate > BigDecimal.ONE) { "implausible rate $rate" }
        return rate
    }
}

private class Provider(val name: String, val url: String, val parse: (String) -> BigDecimal)

/**
 * Fetches the USD to COP rate, keeps the latest one on the device so the app
 * works offline, and exposes it as [rate].
 */
class RateRepository(
    private val prefs: SharedPreferences,
    private val fetch: (String) -> String = ::httpGet,
    private val now: () -> Long = System::currentTimeMillis,
) {
    private val providers = listOf(
        Provider("ExchangeRate-API", "https://open.er-api.com/v6/latest/USD", RateParser::parseErApi),
        Provider(
            "fawazahmed0 currency-api",
            "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json",
            RateParser::parseCurrencyApi,
        ),
    )

    private val mutex = Mutex()
    private val _rate = MutableStateFlow(load())
    val rate: StateFlow<RateInfo?> = _rate

    /** True when there is no saved rate or it is older than [maxAgeMillis]. */
    fun isStale(maxAgeMillis: Long): Boolean {
        val saved = _rate.value ?: return true
        return now() - saved.fetchedAtMillis > maxAgeMillis
    }

    /** Downloads a fresh rate, trying each provider in turn. */
    suspend fun refresh(): Result<RateInfo> = withContext(Dispatchers.IO) {
        mutex.withLock {
            var failure: Throwable = IllegalStateException("no providers")
            for (provider in providers) {
                try {
                    val info = RateInfo(provider.parse(fetch(provider.url)), now(), provider.name)
                    save(info)
                    _rate.value = info
                    return@withLock Result.success(info)
                } catch (e: Exception) {
                    failure = e
                }
            }
            Result.failure(failure)
        }
    }

    private fun load(): RateInfo? {
        val rate = prefs.getString(KEY_RATE, null)?.toBigDecimalOrNull() ?: return null
        return RateInfo(rate, prefs.getLong(KEY_FETCHED_AT, 0L), prefs.getString(KEY_SOURCE, "") ?: "")
    }

    private fun save(info: RateInfo) {
        prefs.edit()
            .putString(KEY_RATE, info.copPerUsd.toPlainString())
            .putLong(KEY_FETCHED_AT, info.fetchedAtMillis)
            .putString(KEY_SOURCE, info.source)
            .apply()
    }

    companion object {
        const val PREFS_NAME = "rates"
        private const val KEY_RATE = "cop_per_usd"
        private const val KEY_FETCHED_AT = "fetched_at"
        private const val KEY_SOURCE = "source"
    }
}

private fun httpGet(url: String): String {
    val connection = URL(url).openConnection() as HttpURLConnection
    try {
        connection.connectTimeout = 15_000
        connection.readTimeout = 15_000
        connection.setRequestProperty("Accept", "application/json")
        check(connection.responseCode == 200) { "HTTP ${connection.responseCode}" }
        return connection.inputStream.bufferedReader().use { it.readText() }
    } finally {
        connection.disconnect()
    }
}
