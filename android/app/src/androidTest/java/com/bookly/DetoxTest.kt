package com.bookly

import androidx.test.rule.ActivityTestRule
import com.wix.detox.Detox
import com.wix.detox.config.DetoxConfig
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.JUnit4

@RunWith(JUnit4::class)
class DetoxTest {
    @Rule
    @JvmField
    val mActivityRule: ActivityTestRule<MainActivity> = ActivityTestRule(MainActivity::class.java, false, false)

    @Test
    fun runDetoxTests() {
        val config = DetoxConfig()
        config.idlePolicyConfig.masterTimeoutSec = 90
        config.idlePolicyConfig.idleResourceTimeoutSec = 60
        Detox.runTests(mActivityRule, config)
    }
}
