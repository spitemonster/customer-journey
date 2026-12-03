<?php
/**
 * @var array $attributes
 * @var WP_Block $block
 * @var string $content
 */
	// convert block list to array for ease of filtering later
	/** @var WP_Block[] $stages */ // type hint for foreach down the line
	$stages = $block->inner_blocks instanceof WP_Block_List
		? iterator_to_array($block->inner_blocks)
		: [];

	if (empty($stages)) return; // nothing to render if no steps have been added

	// filter out any stages that do not have a label
	$filtered_stages = array_values(array_filter($stages, function (WP_Block $stage) {
		return !empty($stage->attributes['label']);
	}));

	if (empty($filtered_stages)) return; // nothing to render if no stages have a label

	$heading = trim($attributes["heading"] ?? "");
	$heading_level = $attributes["headingLevel"] ?? 2;
	$heading_level = max(2, min(4, absint($heading_level))); // clamp heading level

	$autoplay = $attributes['autoplay'];
	$autoplay_interval = $attributes['autoplayInterval'] ?: 3;

	$intro = $attributes["intro"] ?? "";

	// ensure aria references do not interfere among repeated instances of the customer journey block
	$inst_id = wp_unique_id('customer-journey-');
	$heading_id = $inst_id . '_heading';

	// set up block wrapper attributes
	$wrapper_attributes = [
		'class' => 'customer-journey',
		'data-wp-interactive' => 'seon/customer-journey',
	];

	// only add labelled by if there is a heading
	if (!empty($heading)) {
		$wrapper_attributes['aria-labelledby'] = $heading_id;
	}

	// setup interactivity context
	$interactivity_context = [
			'activeStage' => 0,
			'totalStages' => (int)count($filtered_stages),
			'autoplay' => (bool)$autoplay,
			'interval' => (float)max(1, $autoplay_interval),
			'paused' => false,
			'hover' => false,
			'focus' => false,
			'reducedMotion' => false
	];

	wp_interactivity_state('seon/customer-journey', [
		'isActive' => function() {
			$context = wp_interactivity_get_context();
			return $context['index'] === $context['activeStage'];
		}
	])
?>

<section 
	<?= get_block_wrapper_attributes($wrapper_attributes); ?>
	<?= wp_interactivity_data_wp_context($interactivity_context) ?>
	>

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

	<div class="customer-journey__body">
		<ol class="customer-journey__stages">
			<?php foreach ($filtered_stages as $idx => $stage): 
				$stage_attributes = $stage->attributes; 
				$stage_id = wp_unique_id($inst_id . '-' . $idx . '-');
				$label = $stage_attributes['label'] ?? "";
				$description = $stage_attributes['description'] ?? "";

				$media_id = absint($stage_attributes['mediaId'] ?? 0);
				$media_type = '';
				$media_html = '';

				if ($media_id) {
					$mime = (string) get_post_mime_type($media_id);

					if (strpos($mime, 'image/') === 0) {
						$media_type = 'image';
						$media_html = wp_get_attachment_image($media_id, 'large', false, [
							'class'   => 'customer-journey__image',
							'loading' => 0 === $idx ? 'eager' : 'lazy',
						]);
					} elseif (strpos($mime, 'video/') === 0) {
						$src = wp_get_attachment_url($media_id);
						if ($src) {
							$media_type = 'video';
							$media_html = sprintf(
								'<video class="customer-journey__video" src="%s" muted loop playsinline preload="metadata"></video>',
								esc_url($src)
							);
						}
					}
				}

				?>
				<li 
					class="customer-journey-tab"
					<?php echo wp_interactivity_data_wp_context(
						['index' => $idx ]
					); ?>
					data-wp-class--is-active="state.isActive"
					>
					<button 
						type="button"
						id="<?= esc_attr($stage_id . '-toggle') ?>"
						class="customer-journey-tab__toggle"
						aria-controls="<?= esc_attr($stage_id . '-content') ?>"
						data-wp-on--click="actions.select"
						data-wp-bind--aria-expanded="state.isActive"
						>
							<span class="customer-journey-tab__marker">
								<?= esc_html($idx + 1) ?>
							</span>
							<span class="customer-journey-tab__label">
								<?php echo esc_html(wp_strip_all_tags(($label))) ?>
							</span>
					</button>

					<div id="<?= esc_attr($stage_id . '-content') ?>" class="customer-journey-tab__content">
						<div  class="customer-journey-tab__description">
							<?php echo wp_kses_post($description); ?>
						</div>
						<?php if (!empty($media_html)): ?>
							<div 
								class="customer-journey-tab__media"
								data-wp-watch="callbacks.syncVideo"
								>
								<?= $media_html; ?>
							</div>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ol>
	</div>
</section>
