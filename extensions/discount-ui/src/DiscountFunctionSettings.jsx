import "@shopify/ui-extensions/preact";
import {render} from "preact";
import {useState, useEffect} from "preact/hooks";

export default async () => {
  render(<App />, document.body);
};

function App() {
  const {applyMetafieldChange, i18n, discounts} = shopify;
  const discountClassesSignalValue = discounts?.discountClasses?.value ?? [];
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(undefined);

  // Ensure Product discount class is present so the BOGO function runs
  useEffect(() => {
    if (!discounts?.updateDiscountClasses || discountClassesSignalValue.length > 0) {
      setLoading(false);
      return;
    }
    discounts
      .updateDiscountClasses(["product"])
      .then((result) => {
        setLoading(false);
        if (!result.success) setError(i18n.translate("error"));
      })
      .catch(() => {
        setLoading(false);
        setError(i18n.translate("error"));
      });
  }, [discounts?.updateDiscountClasses, discountClassesSignalValue.length, i18n]);

  const handleToggleDiscountClass = async (nextValue) => {
    const nextDiscountClasses = discountClassesSignalValue.includes(nextValue)
      ? discountClassesSignalValue.filter((c) => c !== nextValue)
      : [...discountClassesSignalValue, nextValue];
    const result = await discounts?.updateDiscountClasses?.(nextDiscountClasses);
    if (!result?.success) setError(i18n.translate("error"));
    else setError(undefined);
  };

  const applyExtensionMetafieldChange = async () => {
    await applyMetafieldChange({
      type: "updateMetafield",
      namespace: "$app",
      key: "function-configuration",
      value: JSON.stringify({bogo: true}),
      valueType: "json",
    });
  };

  const resetForm = () => {};

  if (loading) {
    return <s-text>{i18n.translate("loading")}</s-text>;
  }

  return (
    <s-function-settings
      onSubmit={(event) => {
        event.waitUntil?.(applyExtensionMetafieldChange());
      }}
      onReset={resetForm}
    >
      <s-heading>{i18n.translate("title")}</s-heading>
      <s-section>
        <s-stack gap="base">
          {error ? <s-banner tone="critical">{error}</s-banner> : null}
          <s-text>{i18n.translate("intro")}</s-text>
          <s-stack gap="none">
            <s-checkbox
              checked={discountClassesSignalValue.includes("product")}
              onChange={() => handleToggleDiscountClass("product")}
              label={i18n.translate("discountClasses.product")}
              disabled={
                discountClassesSignalValue.length === 1 &&
                discountClassesSignalValue.includes("product")
              }
            />
            <s-checkbox
              checked={discountClassesSignalValue.includes("shipping")}
              onChange={() => handleToggleDiscountClass("shipping")}
              label={i18n.translate("discountClasses.shipping")}
              disabled={
                discountClassesSignalValue.length === 1 &&
                discountClassesSignalValue.includes("shipping")
              }
            />
          </s-stack>
        </s-stack>
      </s-section>
    </s-function-settings>
  );
}
