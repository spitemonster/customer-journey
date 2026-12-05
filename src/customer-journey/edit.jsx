import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
	BlockControls,
	HeadingLevelDropdown,
	store as blockEditorStore,
} from '@wordpress/block-editor';

import { ToggleControl, RangeControl, PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

const STAGE = 'seon/customer-journey-stage';
const MAX_STAGES = 6;

// lock first three from being removed
const TEMPLATE = [
	[ STAGE, { lock: { remove: true } } ],
	[ STAGE, { lock: { remove: true } } ],
	[ STAGE, { lock: { remove: true } } ],
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { heading, headingLevel, intro, autoplay, autoplayInterval } =
		attributes;

	const stageCount = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ),
		[ clientId ]
	);

	const blockProps = useBlockProps( {
		className: 'customer-journey is-enhanced',
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'customer-journey__stages' },
		{
			template: TEMPLATE,
			orientation: 'vertical',
			allowedBlocks: stageCount >= MAX_STAGES ? [] : [ STAGE ],
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Autoplay Controls', 'seon' ) }>
					<ToggleControl
						label={ __( 'Autoplay', 'seon' ) }
						help={ __(
							'Reduced-motion users always start paused.',
							'seon'
						) }
						checked={ autoplay }
						onChange={ ( ap ) => setAttributes( { autoplay: ap } ) }
					/>
					{ autoplay && (
						<RangeControl
							label={ __(
								'Autoplay Interval (seconds)',
								'seon'
							) }
							min={ 1 }
							max={ 10 }
							step={ 0.5 }
							value={ autoplayInterval }
							onChange={ ( interval ) =>
								setAttributes( { autoplayInterval: interval } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<BlockControls group="block">
				<HeadingLevelDropdown
					label={ __( 'Select Heading Level', 'seon' ) }
					value={ headingLevel }
					options={ [ 2, 3, 4 ] }
					onChange={ ( level ) =>
						setAttributes( { headingLevel: level } )
					}
				/>
			</BlockControls>
			<section { ...blockProps }>
				<div className="customer-journey__header">
					<RichText
						tagName={ `h${ headingLevel }` }
						className="customer-journey__heading"
						value={ heading }
						onChange={ ( value ) =>
							setAttributes( { heading: value } )
						}
						placeholder={ __( 'Section Heading', 'seon' ) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="customer-journey__intro"
						value={ intro }
						onChange={ ( value ) =>
							setAttributes( { intro: value } )
						}
						placeholder={ __( 'Section Intro', 'seon' ) }
					/>
				</div>
				<div className="customer-journey__body">
					<ol { ...innerBlocksProps } />
				</div>
			</section>
		</>
	);
}
