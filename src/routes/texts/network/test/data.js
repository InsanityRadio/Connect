/* 
	How data objects could look
	Incremental ("pushed") data should just be the data key
*/

export default
{
	"site": {
		"id": "insanity",
		"name": "Insanity Radio",
		// etc
	},
	"platforms": {
		"twitter/TWITTER_USER_ID": {
			"type": "twitter",
			"handle": "InsanityRadio",
			"display": "Insanity Radio"
			// etc
		},
		"sms/88802": {
			"type": "sms",
			"display": "SMS (88802)"
		}
	},
	// the last 100 messages on all platforms?
	"data": [
		{
			"platform": "twitter/TWITTER_USER_ID",
			"uuid": "1234",
			"user": {
				"display": "display name",
				"handle": "ohai_jamie",
				"uuid": "twitter/OP_USER_ID"
			},
			"date": "rfc2822",
			"body": "Post Body",
			"attachments": ["https://i.imgur.com/x.png"]
		},
		{
			"platform": "sms/",
			"uuid": "1233",
			"user": {
				"display": "01234 567890",
				"handle": "01234 567890",
				"uuid": "sms/00441234567890"
			},
			"date": "rfc2822",
			"body": "Jamie from Bedford here. Love this track could you shout out Kurtis for me?"
		},

	]
}

