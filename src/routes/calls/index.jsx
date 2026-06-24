import React from 'react';
import './index.css';

import { ActionButton, Customizer, createTheme, DetailsList, PrimaryButton, Dialog, ComboBox, IconButton, DefaultButton, Toggle, Dropdown, Text, mergeStyleSets } from '@fluentui/react';

import CallerReadyState from './CallerReadyState';

import Handsets from './Handsets';
import Incoming from './Incoming.jsx';
import MediaDropdown from './MediaDropdown';

import Setup from './Setup';

import { withTelephony} from './TelephonyProvider';

class Calls extends React.Component {
	state = { }
	constructor (props) {
		super(props);
		this.styles = mergeStyleSets({
			container: {
				display: 'flex',
				justifyContent: 'center'
			},
			innerContainer: {
				display: 'flex',
				flex: '0 1 1140px'
			}
		})
	}

	blockedColumns = [
		{
			key: 'number',
			name: 'Number',
			fieldName: 'number'
		},
		{
			key: 'actions',
			name: '',
			minWidth: 50,
			maxWidth: 50,
			onRender: (data) => {
				return <IconButton onClick={ this._unblockNumber.bind(this, data.number) } iconProps={{ iconName: 'Cancel' }} />
			}
		}
	]

	_unblockNumber = (number) => {
		this.props.telephony.unblockNumber(number)
	}

	renderDialog (name) {
		switch (name) {
			case 'setup':
				return (
					<Dialog 
						hidden={ false }
						key="setup"
						onDismiss={ () => this.setState({ dialog: null }) } // yes this won't allow us to dismiss setup
						className="setup-diag"
						dialogContentProps={{ title: 'Setup' }}>

						<Setup handsets={ this.props.telephony.handsets } />

					</Dialog>
				);

			case 'blocked':
				return (
					<Dialog 
						hidden={ false }
						key="setup"
						onDismiss={ () => this.setState({ dialog: null }) } // yes this won't allow us to dismiss setup
						className="setup-diag"
						dialogContentProps={{ title: 'Blocked Numbers' }}>

						<DetailsList items={ this.props.telephony.blocked.map(b => ({ number: b })) } columns={ this.blockedColumns } />

					</Dialog>
				);
		}
		return null;
	}

	render () {

		// let localHandsets = this.state.handsets.filter((a) => this.isLocal(a.extension))

		if (this.state.blocking != null) {
			return this.renderDialog(this.state.blocking)
		}

		return (
			<div className={ this.styles.container }>
				<div className={ this.styles.innerContainer }>
					{ this.state.dialog && this.renderDialog(this.state.dialog) }

					<div className="column column-left">
						<Handsets
							handsets={ this.props.telephony.handsets }
							lines={ this.props.telephony.lines }
							onChange={ this.props.telephony.setHandset }
							handset={ this.props.telephony.handset }
							onParkCall={ this.props.telephony.onParkCall }
							onBlockNumber={ this.props.telephony.onBlockNumber }
							onDumpCall={ this.props.telephony.onDumpCall }
							onAnswer={ this.props.telephony.onAnswer } />

						<div className="left-controls">
							<IconButton iconProps={{ iconName: 'Settings' }} onClick={
								() => (
									window.confirm('This will cause Multicall to reconnect to the server. This may result in calls being dropped and is not recommended during use. Continue?') &&
									this.setState({ dialog: 'setup' })
								)
							} />

							<IconButton iconProps={{ iconName: 'BlockContact' }} onClick={ () => this.setState({ dialog: 'blocked'}) } />
						</div>
					</div>

					<div className="column column-right">
						<Incoming
							lines={ this.props.telephony.lines }
							handsets={ this.props.telephony.handsets }
							handset={ this.props.telephony.handset }
							onParkCall={ this.props.telephony.onParkCall }
							onBlockNumber={ this.props.telephony.onBlockNumber }
							onDumpCall={ this.props.telephony.onDumpCall }
							onAnswer={ this.props.telephony.onAnswer } />
					</div>
				</div>
			</div>
		)
	}
}

export default withTelephony(Calls);
