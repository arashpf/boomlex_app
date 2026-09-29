import com.android.build.api.attributes.ProductFlavorAttr
import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.api.attributes.AttributeCompatibilityRule
import org.gradle.api.attributes.CompatibilityCheckDetails

class MissingMarketFlavorRule implements AttributeCompatibilityRule<ProductFlavorAttr> {
    @Override
    void execute(CompatibilityCheckDetails<ProductFlavorAttr> details) {
        if (details.producerValue == null) {
            details.compatible()
        }
    }
}

class MarketFlavorPlugin implements Plugin<Project> {
    @Override
    void apply(Project project) {
        project.dependencies {
            attributesSchema {
                attribute(ProductFlavorAttr) {
                    compatibilityRules.add(MissingMarketFlavorRule)
                }
            }
        }
    }
}