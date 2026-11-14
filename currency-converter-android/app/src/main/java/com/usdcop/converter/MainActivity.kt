package com.usdcop.converter

import android.os.Build
import android.os.Bundle
import android.text.format.DateUtils
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import java.math.RoundingMode

class MainActivity : ComponentActivity() {
    private val viewModel: ConverterViewModel by viewModels { ConverterViewModel.Factory }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            AppTheme {
                val state by viewModel.state.collectAsStateWithLifecycle()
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

    override fun onResume() {
        super.onResume()
        viewModel.refresh(force = false)
    }
}

@Composable
fun AppTheme(content: @Composable () -> Unit) {
    val dark = isSystemInDarkTheme()
    val colors = when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
            if (dark) dynamicDarkColorScheme(LocalContext.current) else dynamicLightColorScheme(LocalContext.current)
        dark -> darkColorScheme(primary = Color(0xFF7FDBA4))
        else -> lightColorScheme(primary = Color(0xFF1B7F4B))
    }
    MaterialTheme(colorScheme = colors, content = content)
}

@Composable
fun ConverterScreen(
    state: UiState,
    onUsdChange: (String) -> Unit,
    onCopChange: (String) -> Unit,
    onClear: () -> Unit,
    onRefresh: () -> Unit,
) {
    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(
            modifier = Modifier
                .safeDrawingPadding()
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text("Dollars ⇄ Pesos", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)

            AmountField("US dollars (USD)", "US$", state.usd, onUsdChange, "usdField")
            AmountField("Colombian pesos (COP)", "COL$", state.cop, onCopChange, "copField")

            if (state.rate == null) {
                Text(
                    text = if (state.refreshing) "Getting today's exchange rate…"
                    else "Couldn't get the exchange rate. Check your internet connection and tap Refresh.",
                    color = if (state.refreshing) MaterialTheme.colorScheme.onBackground else MaterialTheme.colorScheme.error,
                    modifier = Modifier.testTag("noRate"),
                )
            } else {
                RateCard(state.rate, state.refreshFailed)
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = onClear) { Text("Clear") }
                Spacer(Modifier.weight(1f))
                if (state.refreshing) {
                    CircularProgressIndicator(modifier = Modifier.size(24.dp), strokeWidth = 2.dp)
                } else {
                    TextButton(onClick = onRefresh) { Text("Refresh rate") }
                }
            }
        }
    }
}

@Composable
private fun AmountField(label: String, prefix: String, value: String, onChange: (String) -> Unit, tag: String) {
    OutlinedTextField(
        value = value,
        onValueChange = onChange,
        label = { Text(label) },
        prefix = { Text("$prefix ") },
        singleLine = true,
        textStyle = MaterialTheme.typography.headlineSmall,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        visualTransformation = ThousandsSeparators,
        modifier = Modifier
            .fillMaxWidth()
            .testTag(tag),
    )
}

@Composable
private fun RateCard(rate: RateInfo, refreshFailed: Boolean) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            val perDollar = rate.copPerUsd.setScale(2, RoundingMode.HALF_UP).toPlainString()
            Text(
                text = "1 USD = ${Converter.formatGrouped(perDollar)} COP",
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.testTag("rateLine"),
            )
            val updated = DateUtils.formatDateTime(
                LocalContext.current,
                rate.fetchedAtMillis,
                DateUtils.FORMAT_SHOW_DATE or DateUtils.FORMAT_SHOW_TIME or DateUtils.FORMAT_ABBREV_MONTH,
            )
            Text("Updated $updated", style = MaterialTheme.typography.bodySmall)
            Text("Rates by ${rate.source}", style = MaterialTheme.typography.bodySmall)
            if (refreshFailed) {
                Text(
                    "Couldn't update just now — using the last saved rate.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.error,
                )
            }
        }
    }
}

/** Shows "1234567.5" as "1,234,567.5" while the field keeps the plain number. */
private object ThousandsSeparators : VisualTransformation {
    override fun filter(text: AnnotatedString): TransformedText {
        val grouped = Converter.group(text.text)
        val mapping = object : OffsetMapping {
            override fun originalToTransformed(offset: Int): Int =
                grouped.originalToGrouped[offset.coerceIn(0, text.length)]

            override fun transformedToOriginal(offset: Int): Int {
                val index = grouped.originalToGrouped.indexOfFirst { it >= offset }
                return if (index < 0) text.length else index
            }
        }
        return TransformedText(AnnotatedString(grouped.text), mapping)
    }
}
