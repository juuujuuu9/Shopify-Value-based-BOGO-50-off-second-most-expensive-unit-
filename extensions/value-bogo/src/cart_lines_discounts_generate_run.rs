// Value-Based BOGO: apply 50% to the second-most expensive *unit* in the cart.
// Each line is expanded by quantity so 2x $300 and 1x $200 → units $300, $300, $200;
// the second-most expensive unit is the second $300 (one unit of that line).

use super::schema;
use shopify_function::prelude::*;
use shopify_function::scalars::Decimal;
use shopify_function::Result;

#[shopify_function]
fn cart_lines_discounts_generate_run(
    input: schema::cart_lines_discounts_generate_run::Input,
) -> Result<schema::CartLinesDiscountsGenerateRunResult> {
    let has_product = input
        .discount()
        .discount_classes()
        .contains(&schema::DiscountClass::Product);

    if !has_product {
        return Ok(schema::CartLinesDiscountsGenerateRunResult {
            operations: vec![],
        });
    }

    // One entry per unit: (line id, per-unit amount). Duplicates count.
    let mut units: Vec<(String, Decimal)> = Vec::new();
    for line in input.cart().lines() {
        let qty = (*line.quantity()).max(1);
        let subtotal = line.cost().subtotal_amount().amount();
        let per_unit = Decimal(subtotal.0 / (qty as f64));
        for _ in 0..qty {
            units.push((line.id().clone(), per_unit));
        }
    }

    if units.len() < 2 {
        return Ok(schema::CartLinesDiscountsGenerateRunResult {
            operations: vec![],
        });
    }

    // Sort by per-unit amount descending (highest first).
    units.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));

    // Second-most expensive unit is at index 1. Apply 50% to that one unit.
    let (second_line_id, _) = &units[1];

    Ok(schema::CartLinesDiscountsGenerateRunResult {
        operations: vec![schema::CartOperation::ProductDiscountsAdd(
            schema::ProductDiscountsAddOperation {
                selection_strategy: schema::ProductDiscountSelectionStrategy::First,
                candidates: vec![schema::ProductDiscountCandidate {
                    targets: vec![schema::ProductDiscountCandidateTarget::CartLine(
                        schema::CartLineTarget {
                            id: second_line_id.clone(),
                            quantity: Some(1),
                        },
                    )],
                    message: Some("Valentine's BOGO 50% Off (second item)".to_string()),
                    value: schema::ProductDiscountCandidateValue::Percentage(schema::Percentage {
                        value: Decimal(50.0),
                    }),
                    associated_discount_code: None,
                }],
            },
        )],
    })
}
