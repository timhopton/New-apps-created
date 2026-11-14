package com.usdcop.converter

import android.app.Application
import android.content.Context
import android.os.Looper
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import java.io.IOException

/** Drives the real screen, view model and repository with a fake network. */
@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [34])
class ConverterScreenTest {
    @get:Rule
    val compose = createComposeRule()

    private val prefs = ApplicationProvider.getApplicationContext<Context>()
        .getSharedPreferences("test-rates", Context.MODE_PRIVATE)
    private var clock = 1_000_000L
    private var erApiResponse: String? = """{"result":"success","rates":{"COP":4000}}"""
    private var fallbackResponse: String? = """{"date":"2026-11-13","usd":{"cop":4100}}"""
    private val requested = mutableListOf<String>()

    private fun repository() = RateRepository(
        prefs = prefs,
        fetch = { url ->
            requested += url
            (if ("open.er-api.com" in url) erApiResponse else fallbackResponse) ?: throw IOException("offline")
        },
        now = { clock },
    )

    private fun show(viewModel: ConverterViewModel) {
        compose.setContent {
            val state by viewModel.state.collectAsStateWithLifecycle()
            AppTheme {
                ConverterScreen(
                    state = state,
                    onUsdChange = viewModel::onUsdChange,
                    onCopChange = viewModel::onCopChange,
                    onClear = viewModel::clear,
                    onRefresh = { viewModel.refresh(force = true) },
                )
            }
        }
    }

    /** Waits for [condition], letting background results be delivered to the main thread. */
    private fun await(condition: () -> Boolean) {
        compose.waitUntil(5_000) {
            shadowOf(Looper.getMainLooper()).idle()
            condition()
        }
    }

    private fun awaitRate(viewModel: ConverterViewModel) {
        await { viewModel.state.value.rate != null && !viewModel.state.value.refreshing }
    }

    @Test
    fun convertsDollarsToPesosAndBack() {
        val viewModel = ConverterViewModel(repository())
        show(viewModel)
        viewModel.refresh(force = false)
        awaitRate(viewModel)

        compose.onNodeWithTag("rateLine").assertTextContains("1 USD = 4,000.00 COP")

        compose.onNodeWithTag("usdField").performTextInput("1250.50")
        compose.onNodeWithTag("copField").assertTextContains("5,002,000")
        compose.onNodeWithTag("usdField").assertTextContains("1,250.50")

        compose.onNodeWithTag("copField").performTextReplacement("100000")
        compose.onNodeWithTag("usdField").assertTextContains("25.00")

        compose.onNodeWithText("Clear").performClick()
        assertEquals("", viewModel.state.value.usd)
        assertEquals("", viewModel.state.value.cop)
    }

    @Test
    fun fallsBackToSecondProvider() {
        erApiResponse = null
        val viewModel = ConverterViewModel(repository())
        show(viewModel)
        viewModel.refresh(force = false)
        awaitRate(viewModel)

        compose.onNodeWithTag("rateLine").assertTextContains("1 USD = 4,100.00 COP")
        assertEquals(2, requested.size)
    }

    @Test
    fun savedRateWorksOfflineAndRefreshesOnlyWhenOld() {
        val first = repository()
        val firstViewModel = ConverterViewModel(first)
        firstViewModel.refresh(force = false)
        await { first.rate.value != null && !firstViewModel.state.value.refreshing }
        requested.clear()

        // Later launch with no connection: saved rate is used, and a recent rate is not re-fetched.
        erApiResponse = null
        fallbackResponse = null
        clock += 60 * 60 * 1000L
        val viewModel = ConverterViewModel(repository())
        show(viewModel)
        viewModel.refresh(force = false)
        compose.waitForIdle()
        assertTrue(requested.isEmpty())
        compose.onNodeWithTag("usdField").performTextInput("2")
        compose.onNodeWithTag("copField").assertTextContains("8,000")

        // A day later the app tries again; the failure is reported but the saved rate still works.
        clock += 24 * 60 * 60 * 1000L
        viewModel.refresh(force = false)
        await { viewModel.state.value.refreshFailed }
        assertFalse(requested.isEmpty())
        compose.onNodeWithTag("copField").assertTextContains("8,000")
    }

    @Test
    fun showsMessageWhenNoRateAvailable() {
        erApiResponse = null
        fallbackResponse = null
        val viewModel = ConverterViewModel(repository())
        show(viewModel)
        viewModel.refresh(force = false)
        await { viewModel.state.value.refreshFailed }
        compose.onNodeWithTag("noRate").assertTextContains("Couldn't get the exchange rate", substring = true)
    }
}
