package com.getcapacitor.myapp;

import static org.junit.Assert.*;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Instrumented test, which will execute on an Android device.
 *
 * @see <a href="http://d.android.com/tools/testing">Testing documentation</a>
 */
@RunWith(AndroidJUnit4.class)
public class ExampleInstrumentedTest {

    @Test
    public void useAppContext() throws Exception {
        // Context of the app under test.
        Context appContext = InstrumentationRegistry.getInstrumentation().getTargetContext();

        assertEquals("io.github.hamure.skyace", appContext.getPackageName());
        for (String path : new String[]{"index.html", "app.js", "controls.js",
                "vendor/fabric.min.js", "vendor/matter.min.js", "vendor/fonts.css"}) {
            try (java.io.InputStream asset = appContext.getAssets().open("public/" + path)) {
                assertTrue(path, asset.read() >= 0);
            }
        }
    }
}
