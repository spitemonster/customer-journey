import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
	MediaReplaceFlow,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	TextControl,
	ToolbarButton,
	PanelRow,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useState, useEffect } from '@wordpress/element';

const ALLOWED_MEDIA_TYPES = [ 'image', 'video' ];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { label, description, mediaId, mediaType, mediaUrl, mediaAlt } =
		attributes;

	// store the selected step block so it stays active if the user focuses on something else
	const { order, selectedId } = useSelect(
		( select ) => {
			const {
				getBlockRootClientId,
				getBlockOrder,
				getSelectedBlockClientId,
			} = select( blockEditorStore );
			return {
				order: getBlockOrder( getBlockRootClientId( clientId ) ),
				selectedId: getSelectedBlockClientId(),
			};
		},
		[ clientId ]
	);

	const [ lastSelectedId, setLastSelectedId ] = useState( null );

	useEffect( () => {
		if ( order.includes( selectedId ) ) {
			setLastSelectedId( selectedId );
		}
	}, [ order, selectedId ] );

	const activeId = order.includes( lastSelectedId )
		? lastSelectedId
		: order[ 0 ];
	const isActive = activeId === clientId;

	const blockProps = useBlockProps( {
		className: isActive
			? 'customer-journey-tab is-active'
			: 'customer-journey-tab',
	} );

	const onSelectMedia = ( media ) =>
		setAttributes( {
			mediaId: media.id,
			mediaType: media.type,
			mediaUrl: media.url,
		} );

	const onRemoveMedia = () =>
		setAttributes( {
			mediaId: 0,
			mediaType: '',
			mediaUrl: '',
			mediaAlt: '',
		} );

	return (
		<>
			<BlockControls group="other">
				<MediaUploadCheck>
					{ mediaId > 0 ? (
						<MediaReplaceFlow
							mediaId={ mediaId }
							mediaURL={ mediaUrl }
							allowedTypes={ ALLOWED_MEDIA_TYPES }
							accept="image/*,video/*"
							onSelect={ onSelectMedia }
							onReset={ onRemoveMedia }
							name={ __( 'Replace Media', 'seon' ) }
						/>
					) : (
						<MediaUpload
							onSelect={ onSelectMedia }
							allowedTypes={ ALLOWED_MEDIA_TYPES }
							render={ ( { open } ) => (
								<ToolbarButton onClick={ open }>
									{ __( 'Add Media', 'seon' ) }
								</ToolbarButton>
							) }
						/>
					) }
				</MediaUploadCheck>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Media', 'seon' ) }>
					{ mediaUrl && mediaType === 'video' && (
						<video
							src={ mediaUrl }
							muted
							loop
							autoPlay
							playsInline
							style={ { width: '100%' } }
						/>
					) }
					{ mediaUrl && mediaType === 'image' && (
						<img
							src={ mediaUrl }
							alt=""
							style={ { width: '100%' } }
						/>
					) }
					<PanelRow>
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelectMedia }
								allowedTypes={ ALLOWED_MEDIA_TYPES }
								value={ mediaId }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ mediaId
											? __( 'Replace Media', 'seon' )
											: __( 'Select Media', 'seon' ) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ mediaId > 0 && (
							<Button
								variant="link"
								isDestructive
								onClick={ onRemoveMedia }
							>
								{ __( 'Remove Media', 'seon' ) }
							</Button>
						) }
					</PanelRow>
					<PanelRow>
						<TextControl
							value={ mediaAlt }
							label={ __( 'Media Alt Text', 'seon' ) }
							help={ __(
								"Leave empty to use the selected media's alt or short description field.",
								'seon'
							) }
							onChange={ ( alt ) =>
								setAttributes( { mediaAlt: alt } )
							}
						/>
					</PanelRow>
				</PanelBody>
			</InspectorControls>

			<li { ...blockProps }>
				<div className="customer-journey-tab__toggle">
					<span className="customer-journey-tab__marker">
						<span className="customer-journey-tab__count">
							{ order.indexOf( clientId ) + 1 }
						</span>
					</span>
					<RichText
						tagName="span"
						className="customer-journey-tab__label"
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						placeholder={ __( 'Step label', 'seon' ) }
						allowedFormats={ [] }
						disableLineBreaks
					/>
				</div>
				<div className="customer-journey-tab__content">
					<RichText
						tagName="div"
						className="customer-journey-tab__description"
						value={ description }
						onChange={ ( value ) =>
							setAttributes( { description: value } )
						}
						placeholder={ __( 'Describe this step…', 'seon' ) }
						allowedFormats={ [
							'core/bold',
							'core/italic',
							'core/link',
						] }
					/>
					{ mediaUrl && (
						<div className="customer-journey-tab__media">
							{ mediaType === 'video' ? (
								<video
									className="customer-journey__video"
									src={ mediaUrl }
									muted
									loop
									playsInline
									preload="metadata"
								/>
							) : (
								<img
									className="customer-journey__image"
									src={ mediaUrl }
									alt=""
								/>
							) }
						</div>
					) }
				</div>
			</li>
		</>
	);
}
