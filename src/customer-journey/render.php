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

	if (empty($filtered_stages)) return; // skip if none of the stages are valid

	$heading = trim($attributes["heading"] ?? "");
	$heading_level = $attributes["headingLevel"] ?? 2;
	$heading_level = max(2, min(4, absint($heading_level))); // clamp heading level

	$autoplay = (bool) ($attributes['autoplay'] ?? true);
	$autoplay_interval = $attributes['autoplayInterval'] ?: 3;

	$has_video = false;

	$intro = $attributes["intro"] ?? "";

	// ensure aria references do not interfere among repeated instances of the customer journey block
	$inst_id = wp_unique_id('customer-journey-');
	$heading_id = $inst_id . '_heading';

	// set up block wrapper attributes
	$wrapper_attributes = [
		'class' => 'customer-journey',
		'data-wp-interactive' => 'seon/customer-journey',
	];

	// only add labelledby to section if there is content in the heading attribute
	if (!empty($heading)) {
		$wrapper_attributes['aria-labelledby'] = $heading_id;
	}

	// setup interactivity context
	$interactivity_context = [
		'activeStage' => 0,
		'totalStages' => (int) count($filtered_stages),
		'interval' => (float) max(1, $autoplay_interval),
		'paused' => ! $autoplay,
		'focus' => false,
		'hoveredStage' => null,
	];

	// labels for play/pause button which controls all motion
	$labels = [
		'pause' => __('Pause animation', 'seon'),
		'play' => __('Play animation', 'seon')
	];

	wp_interactivity_state('seon/customer-journey', [
		'labels' => $labels,
		'isActive' => function () {
			$context = wp_interactivity_get_context();
			return $context['index'] === $context['activeStage'];
		},

		'isAdvancing' => function () {
			$context = wp_interactivity_get_context();
			return $context['totalStages'] > 1 && ! $context['paused'];
		},

		'playPauseLabel' => function () use ($labels) {
			$context = wp_interactivity_get_context();
			return $context['paused'] ? $labels['play'] : $labels['pause'];
		},
	]);
?>

<section 
	<?= get_block_wrapper_attributes($wrapper_attributes); ?>
	<?= wp_interactivity_data_wp_context($interactivity_context) ?> data-wp-class--is-advancing="state.isAdvancing"
	data-wp-watch--autoplay="callbacks.startAutoplay" data-wp-init--motion="callbacks.watchReducedMotion"
	data-wp-on--focusin="actions.focus"
	data-wp-on--focusout="actions.focus"
	data-wp-on--keydown="actions.keydown"
	>

	<div class="customer-journey__header">
		<?php if (!empty($heading)) {
			printf(
				'<h%1$d class="customer-journey__heading" id="%3$s">%2$s</h%1$d>',
				absint($heading_level),
				wp_kses_post($heading),
				esc_attr($heading_id)
			);
		} ?>
		<?php if (!empty($intro)): ?>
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
					$media_type = (string) get_post_mime_type($media_id);

					if (strpos($media_type, 'image/') === 0) {
						$media_type = 'image';
						$media_html = wp_get_attachment_image($media_id, 'large', false, [
							'class' => 'customer-journey__image',
							'loading' => 0 === $idx ? 'eager' : 'lazy',
						]);
					} elseif (strpos($media_type, 'video/') === 0) {
						$src = wp_get_attachment_url($media_id);
						if ($src) {
							$media_type = 'video';
							$has_video = true;
							$media_html = sprintf(
								'<video 
									class="customer-journey__video" 
									src="%s" 
									muted 
									loop 
									playsinline 
									preload="metadata"
									></video>',
								esc_url($src)
							);
						}
					}
				}

			?>
				<li class="customer-journey-tab" 
					data-wp-class--is-upcoming="state.isUpcoming"
					data-wp-class--is-active="state.isActive"
					data-wp-class--is-completed="state.isCompleted"
					data-wp-on--pointerenter="actions.hover"
					data-wp-on--pointerleave="actions.hover"
					<?php echo wp_interactivity_data_wp_context(
						['index' => $idx]
					); ?>
					>

					<button 
						type="button" 
						id="<?= esc_attr($stage_id . '-toggle') ?>" 
						class="customer-journey-tab__toggle"
						aria-controls="<?= esc_attr($stage_id . '-content') ?>" 
						data-wp-on--click="actions.select"
						data-wp-bind--aria-expanded="state.isActive"
						data-stage-index="<?= $idx; ?>"
						>

						<span class="customer-journey-tab__marker">
							<span class="tab-marker-count">
								<?= esc_html($idx + 1) ?>
							</span>
						</span>
						<span class="customer-journey-tab__label">
							<?php echo esc_html(wp_strip_all_tags(($label))) ?>
						</span>
					</button>

					<figure id="<?= esc_attr($stage_id . '-content') ?>" class="customer-journey-tab__content">
						<figcaption class="customer-journey-tab__description">
							<?php echo wp_kses_post($description); ?>
						</figcaption>
						<?php if (!empty($media_html)): ?>
							<div class="customer-journey-tab__media" data-wp-watch="callbacks.syncVideo">
								<?= $media_html; ?>
							</div>
						<?php endif; ?>
					</figure>
				</li>
			<?php endforeach; ?>
		</ol>
		<?php
		$show_motion_toggle = count($filtered_stages) > 1 || $has_video;
		if ($show_motion_toggle): ?>
			<button type="button" id="<?= esc_attr($inst_id . '_play-button') ?>" class="customer-journey__play-button"
				data-wp-class--is-paused="context.paused" data-wp-on--click="actions.togglePaused"
				data-wp-bind--aria-label="state.playPauseLabel">
				<?php // TEMP: visible text label until play/pause icons are added; swap for aria-hidden SVGs later ?>
				<span class="customer-journey__play-button-text" data-wp-text="state.playPauseLabel">
					<?= esc_html($autoplay ? $labels['pause'] : $labels['play']) ?>
				</span>
			</button>
		<?php endif; ?>
	</div>
</section>