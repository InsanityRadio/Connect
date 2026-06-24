import React from 'react';
import ReactDOM from 'react-dom';
import App from './app';
import { BrowserRouter as Router } from 'react-router-dom';

import { library } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { initializeIcons, registerIcons } from '@fluentui/react';
// import {  } from '@uifabric/styling';

initializeIcons(/* optional base url */);

registerIcons({
	icons: {
		'Twitter': <FontAwesomeIcon icon={['fas', 'twitter']} />,
		'Facebook': <FontAwesomeIcon icon={['fas', 'facebook']} />,
	}
});

library.add(fas);

globalThis.process = {
	env: { }
}

ReactDOM.render(<Router><App /></Router>, document.querySelector("#root"))