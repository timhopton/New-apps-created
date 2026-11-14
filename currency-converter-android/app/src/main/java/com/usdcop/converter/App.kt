package com.usdcop.converter

import android.app.Application
import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit

class App : Application() {
    val repository: RateRepository by lazy {
        RateRepository(getSharedPreferences(RateRepository.PREFS_NAME, Context.MODE_PRIVATE))
    }

    override fun onCreate() {
        super.onCreate()
        scheduleDailyRefresh()
    }

    /** Asks Android to fetch the rate once a day in the background, whenever there is a connection. */
    private fun scheduleDailyRefresh() {
        val request = PeriodicWorkRequestBuilder<RateRefreshWorker>(24, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .build()
        WorkManager.getInstance(this)
            .enqueueUniquePeriodicWork("daily-rate-refresh", ExistingPeriodicWorkPolicy.KEEP, request)
    }
}

class RateRefreshWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val repository = (applicationContext as App).repository
        return if (repository.refresh().isSuccess) Result.success() else Result.retry()
    }
}
