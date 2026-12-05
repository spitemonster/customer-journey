<?php
/**
 * Server-side render template for the Customer Journey block.
 *
 * @package Seon
 *
 * @var array    $attributes Block attributes.
 * @var WP_Block $block      Block instance.
 * @var string   $content    Block inner content.
 */

/**
 * Inner stage blocks, converted to an array for ease of filtering later.
 *
 * @var WP_Block[] $stages
 */
$stages = $block->inner_blocks instanceof WP_Block_List
	? iterator_to_array( $block->inner_blocks )
	: array();

if ( empty( $stages ) ) {
	return; // Nothing to render if no steps have been added.
}

// Filter out any stages that do not have a label.
$filtered_stages = array_values(
	array_filter(
		$stages,
		function ( WP_Block $stage ) {
			return ! empty( $stage->attributes['label'] );
		}
	)
);

if ( empty( $filtered_stages ) ) {
	return; // Skip if none of the stages are valid.
}

$filtered_stages = array_slice( $filtered_stages, 0, 6 ); // Matches editor max.

$heading       = trim( $attributes['heading'] ?? '' );
$heading_level = $attributes['headingLevel'] ?? 2;
$heading_level = max( 2, min( 4, absint( $heading_level ) ) ); // Clamp heading level.

$autoplay          = (bool) ( $attributes['autoplay'] ?? true );
$autoplay_interval = ! empty( $attributes['autoplayInterval'] ) ? $attributes['autoplayInterval'] : 3;

$has_video = false;

$intro = $attributes['intro'] ?? '';

// Ensure aria references do not interfere among repeated instances of the customer journey block.
$inst_id    = wp_unique_id( 'customer-journey-' );
$heading_id = $inst_id . '_heading';

// Set up block wrapper attributes.
$wrapper_attributes = array(
	'class'               => 'customer-journey',
	'data-wp-interactive' => 'seon/customer-journey',
);

// Only add labelledby to section if there is content in the heading attribute.
if ( ! empty( $heading ) ) {
	$wrapper_attributes['aria-labelledby'] = $heading_id;
}

// Set up interactivity context.
$interactivity_context = array(
	'activeStage'  => 0,
	'totalStages'  => (int) count( $filtered_stages ),
	'interval'     => (float) max( 1, $autoplay_interval ),
	'paused'       => ! $autoplay,
	'focus'        => false,
	'hoveredStage' => null,
	'inView'       => false,
	'enhanced'     => false,
	'elapsed'      => 0,
);

// Labels for play/pause button which controls all motion.
$labels = array(
	'pause' => __( 'Pause animation', 'seon' ),
	'play'  => __( 'Play animation', 'seon' ),
);

wp_interactivity_state(
	'seon/customer-journey',
	array(
		'labels'         => $labels,
		'isActive'       => function () {
			$context = wp_interactivity_get_context();
			return $context['index'] === $context['activeStage'];
		},
		'isAdvancing'    => function () {
			$context = wp_interactivity_get_context();
			return $context['totalStages'] > 1 && ! $context['paused'] && $context['inView'];
		},

		'playPauseLabel' => function () use ( $labels ) {
			$context = wp_interactivity_get_context();
			return $context['paused'] ? $labels['play'] : $labels['pause'];
		},
		'isUpcoming'     => function () {
			$context = wp_interactivity_get_context();
			return $context['activeStage'] < $context['index'];
		},
		'isCompleted'    => function () {
			$context = wp_interactivity_get_context();
			return $context['activeStage'] > $context['index'];
		},
		'describedBy'    => function () {
			$context = wp_interactivity_get_context();
			return $context['index'] === $context['activeStage'] ? $context['descriptionId'] : null;
		},
		'videoTabIndex'  => function () {
			return null;
		},
		'videoHidden'    => function () {
			return null;
		},
	)
);
?>

<section
	<?php echo get_block_wrapper_attributes( $wrapper_attributes ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>
	<?php echo wp_interactivity_data_wp_context( $interactivity_context ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core. ?>
	data-wp-class--is-advancing="state.isAdvancing"
	data-wp-watch--autoplay="callbacks.startAutoplay" data-wp-init--motion="callbacks.watchReducedMotion"
	data-wp-watch--progress="callbacks.syncProgress"
	data-wp-init--in-view="callbacks.watchInView"
	data-wp-init--enhance="callbacks.enhance"
	data-wp-class--is-enhanced="context.enhanced"
	data-wp-on--focusin="actions.focus"
	data-wp-on--focusout="actions.focus"
	data-wp-on--keydown="actions.keydown"
	>

	<div class="customer-journey__header">
		<?php
		if ( ! empty( $heading ) ) {
			printf(
				'<h%1$d class="customer-journey__heading" id="%3$s">%2$s</h%1$d>',
				absint( $heading_level ),
				wp_kses_post( $heading ),
				esc_attr( $heading_id )
			);
		}
		?>
		<?php if ( ! empty( $intro ) ) : ?>
			<div class="customer-journey__intro">
				<?php echo wp_kses_post( $intro ); ?>
			</div>
		<?php endif; ?>
	</div>

	<div class="customer-journey__body">
		<ol class="customer-journey__stages" role="list">
			<?php
			foreach ( $filtered_stages as $idx => $stage ) :
				$stage_attributes = $stage->attributes;
				$stage_id         = wp_unique_id( $inst_id . '-' . $idx . '-' );
				$label            = $stage_attributes['label'] ?? '';
				$description      = $stage_attributes['description'] ?? '';

				$media_id   = absint( $stage_attributes['mediaId'] ?? 0 );
				$media_type = '';

				$media_alt = $stage_attributes['mediaAlt'];

				if ( $media_id ) {
					$mime = (string) get_post_mime_type( $media_id );

					if ( str_contains( $mime, 'image' ) ) {
						$media_type = 'image';
					} elseif ( str_contains( $mime, 'video' ) ) {
						$media_type = 'video';
						$has_video  = true;
					}
				}

				?>
				<li class="customer-journey-tab"
					data-wp-class--is-upcoming="state.isUpcoming"
					data-wp-class--is-active="state.isActive"
					data-wp-class--is-completed="state.isCompleted"
					data-wp-on--pointerenter="actions.hover"
					data-wp-on--pointerleave="actions.hover"
					<?php
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by core.
					echo wp_interactivity_data_wp_context(
						array(
							'index'         => $idx,
							'descriptionId' => ! empty( $description ) ? $stage_id . '-description' : null,
						)
					);
					?>
					>

					<button
						type="button"
						id="<?php echo esc_attr( $stage_id . '-toggle' ); ?>"
						class="customer-journey-tab__toggle"
						aria-controls="<?php echo esc_attr( $stage_id . '-content' ); ?>"
						data-wp-on--click="actions.select"
						data-wp-bind--aria-expanded="state.isActive"
						data-wp-bind--aria-describedby="state.describedBy"
						data-stage-index="<?php echo esc_attr( $idx ); ?>"
						>

						<span class="customer-journey-tab__marker">
							<span class="customer-journey-tab__count" aria-hidden="true">
								<?php echo esc_html( $idx + 1 ); ?>
							</span>
						</span>
						<span class="customer-journey-tab__label">
							<?php echo esc_html( wp_strip_all_tags( ( $label ) ) ); ?>
						</span>
					</button>

					<div id="<?php echo esc_attr( $stage_id . '-content' ); ?>" class="customer-journey-tab__content">

						<div id="<?php echo esc_attr( $stage_id . '-description' ); ?>" class="customer-journey-tab__description">
							<?php echo wp_kses_post( $description ); ?>
						</div>

						<?php if ( ! empty( $media_type ) ) : ?>
							<div class="customer-journey-tab__media" data-wp-watch="callbacks.syncVideo">
								<?php
								if ( 'image' === $media_type ) :
									$img_options = array(
										'loading' => $idx > 0 ? 'lazy' : 'eager',
									);

									// WP will pull the media's alt text by default if not included in options array.
									if ( ! empty( $media_alt ) ) {
										$img_options['alt'] = $media_alt;
									}

									echo wp_get_attachment_image(
										$media_id,
										array( 640, 600 ),
										false,
										$img_options
									);
								elseif ( 'video' === $media_type ) :
									$src               = wp_get_attachment_url( $media_id );
									$media_description =
										! empty( $media_alt )
											? $media_alt
											: wp_get_attachment_caption( $media_id );
									?>
									<video
										class="customer-journey__video"
										src="<?php echo esc_url( $src ); ?>"
										muted
										loop
										playsinline
										data-wp-bind--controls="!context.enhanced"
										data-wp-bind--aria-hidden="state.videoHidden"
										tabindex="-1"
										<?php if ( ! empty( $media_description ) ) : ?>
											aria-label="<?php echo esc_attr( $media_description ); ?>"
										<?php endif; ?>
										preload="<?php echo 0 === $idx ? 'metadata' : 'none'; ?>"
									></video>
								<?php endif; ?>
							</div>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ol>
		<?php if ( count( $filtered_stages ) > 1 || $has_video ) : ?>
			<button
				type="button"
				id="<?php echo esc_attr( $inst_id . '_play-button' ); ?>"
				class="customer-journey__play-button"
				data-wp-class--is-paused="context.paused"
				data-wp-on--click="actions.togglePaused"
				data-wp-bind--aria-label="state.playPauseLabel"
				>
				<span class="customer-journey__play-button__text">
					<svg
						class="play"
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="white"
						aria-hidden="true">
							<path d="M5 3.1v9.8a.9.9 0 0 0 1.4.75l7.3-4.9a.9.9 0 0 0 0-1.5L6.4 2.35A.9.9 0 0 0 5 3.1Z"></path>
					</svg>
					<svg
						class="pause"
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="white"
						aria-hidden="true">
							<rect x="3.5" y="2.5" width="3" height="11" rx="1"></rect>
							<rect x="9.5" y="2.5" width="3" height="11" rx="1"></rect>
					</svg>
				</span>
			</button>
		<?php endif; ?>
	</div>
</section>