package com.usdcop.converter

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class UiState(
    val usd: String = "",
    val cop: String = "",
    val rate: RateInfo? = null,
    val refreshing: Boolean = false,
    val refreshFailed: Boolean = false,
)

class ConverterViewModel(private val repository: RateRepository) : ViewModel() {
    private enum class Field { USD, COP }

    private var lastEdited = Field.USD
    private val _state = MutableStateFlow(UiState(rate = repository.rate.value))
    val state: StateFlow<UiState> = _state

    init {
        // Re-run the conversion whenever a new rate arrives (including from the daily background job).
        viewModelScope.launch {
            repository.rate.collect { rate -> _state.update { recompute(it.copy(rate = rate)) } }
        }
    }

    fun onUsdChange(text: String) {
        lastEdited = Field.USD
        _state.update { recompute(it.copy(usd = Converter.sanitize(text, Converter.USD_DECIMALS))) }
    }

    fun onCopChange(text: String) {
        lastEdited = Field.COP
        _state.update { recompute(it.copy(cop = Converter.sanitize(text, Converter.COP_DECIMALS))) }
    }

    fun clear() {
        _state.update { it.copy(usd = "", cop = "") }
    }

    /** Fetches a new rate. Unless [force] is set, does nothing when the saved rate is recent. */
    fun refresh(force: Boolean) {
        if (_state.value.refreshing) return
        if (!force && !repository.isStale(AUTO_REFRESH_AGE_MILLIS)) return
        _state.update { it.copy(refreshing = true) }
        viewModelScope.launch {
            val ok = repository.refresh().isSuccess
            _state.update { it.copy(refreshing = false, refreshFailed = !ok) }
        }
    }

    private fun recompute(state: UiState): UiState {
        val rate = state.rate?.copPerUsd ?: return state
        return when (lastEdited) {
            Field.USD -> state.copy(cop = Converter.usdToCop(state.usd, rate))
            Field.COP -> state.copy(usd = Converter.copToUsd(state.cop, rate))
        }
    }

    companion object {
        /** Opening the app re-checks the rate if the saved one is older than this. */
        const val AUTO_REFRESH_AGE_MILLIS = 6 * 60 * 60 * 1000L

        val Factory: ViewModelProvider.Factory = viewModelFactory {
            initializer {
                val app = this[ViewModelProvider.AndroidViewModelFactory.APPLICATION_KEY] as App
                ConverterViewModel(app.repository)
            }
        }
    }
}
