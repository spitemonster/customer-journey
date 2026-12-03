<?php
/**
 * @var array $attributes
 * @var WP_Block $block
 * @var string $content
 */
	$stages = $block->inner_blocks ?? [];

	if (empty($stages)) return; // nothing to render if no steps have been added

	$heading = trim($attributes["heading"] ?? "");
	$heading_level = $attributes["headingLevel"] ?? 2;
	$heading_level = max(2, min(4, absint($heading_level)));

	// ensure aria references do not interfere among repeated instances of the customer journey block
	$inst_id = wp_unique_id('customer-journey-');
	$heading_id = $inst_id . $inst_id;

	$intro = $attributes["intro"] ?? "";
?>

<section 
	<?php echo get_block_wrapper_attributes(); ?> 
	aria-labelledby="<?= esc_attr($heading_id) ?>">

	<div class="customer-journey__header">
		<?php if (!empty($heading)) {
			printf(
				'<h%1$d class="customer-journey__heading" id="%3$s">%2$s</h%1$d>',
				absint($heading_level),
				wp_kses_post($heading),
				esc_attr($heading_id)
			);
		}?>
		<?php if (!empty($intro)) : ?>
			<div class="customer-journey__intro">
			<?php echo wp_kses_post($intro) ?>
			</div>
		<?php endif; ?>
	</div>

	<div class="customer-journey__stages">
		<ol role="tablist" aria-orientation="vertical">
			<?php foreach ($stages as $idx => $stage): 
				$stage_attributes = $stage->attributes; 
				$label = $stage_attributes['label'] ?? "";
				
				if (empty($label)) continue;

				$description = $stage_attributes['description'];

				$stage_id = wp_unique_id($inst_id . '-' . $idx . '-');
				?>
				<li role="presentation" class="customer-journey-tab">
					<button class="customer-journey-tab__label" 
						role="tab"
						aria-describedby="<?= esc_attr($stage_id) ?>"
						aria-selected="false">
							<span class="customer-journey-tab__marker"></span>
							<span><?php echo esc_html(wp_strip_all_tags(($label))) ?></span>
					</button>
					<div id="<?= esc_attr($stage_id) ?>" class="customer-journey-tab__description">
						<?php echo wp_kses_post($description); ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="customer-journey__media">

		</div>
	</div>
</section>
