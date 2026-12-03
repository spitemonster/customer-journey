<?php
/**
 * @var array $attributes
 * @var WP_Block $block
 * @var string $content
 */
	$steps = $block->inner_blocks ?? [];

	if (empty($steps)) return; // nothing to render if no steps have been added

	$heading = trim(wp_strip_all_tags($attributes["heading"])) ?? "";
	$heading_level = $attributes["headingLevel"] ?? 2;
	$intro = $attributes["intro"] ?? "";
?>

<div <?php echo get_block_wrapper_attributes(); ?>>
	<div class="customer-journey__header">
		<?php if (!empty($heading)) {
			printf(
				'<h%1$d class="customer-journey__heading">%2$s</h%1$d>',
				absint( $heading_level ),
				wp_kses_post( $heading )
			);
		}?>
		<?php if (!empty($intro)): ?>
			<div class="customer-journey__intro">
				<?= $intro; ?>
			</div>
		<?php endif; ?>
	</div>
	<div class="customer-journey__steps">
		<ol>
			<?php foreach ($steps as $step): 
					$attributes = $step->attributes; 
					$label = $attributes['label'] ?? "";
					$description = $attributes['description'];
				?>
				<li>
					<span class="customer-journey-step__label"><?= $label ?></span>
					<span class="customer-journey-step__description"><?= $description; ?></span>
				</li>
			<?php endforeach; ?>
		</ol>
		<div class="customer-journey__media">

		</div>
	</div>
</div>
