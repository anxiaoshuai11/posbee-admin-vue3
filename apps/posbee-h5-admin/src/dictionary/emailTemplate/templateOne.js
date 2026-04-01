import store from '@/store';
import { domainNameList } from '@/dictionary/domain';

//模版一
//https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_email.png
//https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_facebook.png
//https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_instagram.png
//https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_twitter.png
export function emailOneTemplate() {
    let base = 'https://www.fronteats.com';
    if (process.env.VUE_APP_BASE_ENV !== 'production') {
        base = domainNameList.find((item) => item.env === process.env.VUE_APP_BASE_ENV)?.origin;
    }
    let onlineUrl = `${base}/product/#/pos/home/home?mid=${store.state.user.merchantDetail.mid}`;
    let unsubscribeUrl = `${base}/pbee/#/pages/unsubscribeEmail/index?id=${store.state.user.merchantDetail.merchantId}&email=-customerEmail-`;

    return [
        {
            //top bar
            id: 1,
            type: 'mj-section',
            sectionType: 'header',
            attributes: {
                padding: '12px 18px',
                'text-align': 'left',
                'border-bottom': '1px solid #D9D9D9',
                'background-color': '#F7F7F7'
            },
            children: [
                {
                    id: 2,
                    type: 'mj-column',
                    attributes: {
                        'vertical-align': 'middle',
                        width: '48px',
                        height: '48px',
                        padding: '0'
                    },
                    children: [
                        {
                            //logo
                            id: 3,
                            type: 'mj-image',
                            attributes: {
                                src: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_email.png',
                                width: '48px',
                                height: '48px',
                                alt: 'logo',
                                padding: '0'
                            }
                        }
                    ]
                },
                {
                    id: 4,
                    type: 'mj-column',
                    attributes: {
                        'vertical-align': 'middle'
                    },
                    children: [
                        {
                            //title
                            id: 5,
                            type: 'mj-text',
                            attributes: {
                                'padding-left': '14px'
                            },
                            //发件人名称，邮件主题
                            content:
                                '<p style="text-align: left;"><span style="font-size: 14px;color: #333333;">发件人名称</span></p><p style="padding-top: 8px;text-align: left;"><strong style="font-size: 14px;color:#333333;">邮件主题</strong></p>'
                        }
                    ]
                }
            ]
        },
        {
            //图片
            id: 6,
            type: 'mj-section',
            attributes: {
                padding: '0px',
                'background-color': '#F7F7F7'
            },
            children: [
                {
                    id: 7,
                    type: 'mj-column',
                    attributes: {
                        padding: '28px 0px'
                    },
                    children: [
                        {
                            id: 8,
                            type: 'mj-image',
                            attributes: {
                                src: store.state.user.merchantDetail.logo,
                                // src: '',
                                width: '120px',
                                height: '120px',
                                alt: 'image',
                                padding: '0'
                            }
                        }
                    ]
                }
            ]
        },
        {
            //标题
            id: 9,
            type: 'mj-section',
            attributes: {
                padding: '0',
                'background-color': '#ffffff'
            },
            children: [
                {
                    id: 10,
                    type: 'mj-column',
                    attributes: {
                        'padding-top': '12px',
                        'padding-bottom': '12px'
                    },
                    children: [
                        {
                            id: 11,
                            type: 'mj-text',
                            textType: 'title',
                            attributes: {
                                padding: '0'
                            },
                            content: '<p style="text-align: center;"><strong style="font-size: 40px;">Celebrate with Us!</strong></p>'
                        }
                    ]
                }
            ]
        },
        {
            //文案内容
            id: 12,
            type: 'mj-section',
            sectionType: 'content-text',
            attributes: {
                padding: '0',
                'background-color': '#ffffff'
            },
            children: [
                {
                    id: 13,
                    type: 'mj-column',
                    attributes: {
                        padding: '0',
                        'padding-left': '40px',
                        'padding-right': '40px'
                    },
                    children: [
                        {
                            id: 14,
                            type: 'mj-text',
                            //文本类型
                            textType: 'text',
                            attributes: {
                                padding: '0'
                            },
                            content:
                                '<p style="line-height: normal;text-align: center;"><span style="font-size: 18px;">We are thrilled to welcome you and your loved ones for a day filled with great taste and wonderful company. Every dish is prepared with care, ensuring a memorable experience. Join us to celebrate connection and flavor!</span></p>'
                        }
                    ]
                }
            ]
        },
        {
            //点击跳转到online order
            id: 15,
            type: 'mj-section',
            //块的类型
            sectionType: 'online-button',
            //是否删除 1删除 0不删除
            isDelete: 0,
            attributes: {
                'background-color': '#ffffff',
                'padding-bottom': '0'
            },
            children: [
                {
                    id: 16,
                    type: 'mj-column',
                    attributes: {
                        'padding-top': '24px',
                        'padding-bottom': '24px'
                    },
                    children: [
                        {
                            id: 17,
                            type: 'mj-button',
                            attributes: {
                                href: onlineUrl,
                                'background-color': '#111111',
                                'padding-left': '24px',
                                'padding-right': '24px',
                                'padding-top': '12px',
                                'padding-bottom': '12px'
                            },
                            content: 'VISIT OUR WEBSITE'
                        }
                    ]
                }
            ]
        },
        {
            //店铺名称
            id: 18,
            type: 'mj-section',
            attributes: {
                'background-color': '#ffffff',
                'padding-bottom': '0'
            },
            children: [
                {
                    id: 19,
                    type: 'mj-column',
                    attributes: {
                        padding: '0'
                    },
                    children: [
                        {
                            id: 20,
                            type: 'mj-text',
                            textType: 'text',
                            attributes: {
                                padding: '0'
                            },
                            content: `<p style="text-align: center;"><strong style="font-size: 12px;color: #333333;">${store.state.user.merchantDetail.merchantName}</strong></p>`
                        }
                    ]
                }
            ]
        },
        {
            //店铺地址
            id: 21,
            type: 'mj-section',
            attributes: {
                'padding-top': 0,
                'padding-bottom': '10px',
                'padding-left': '0',
                'padding-right': '0',
                'background-color': '#ffffff'
            },
            children: [
                {
                    id: 22,
                    type: 'mj-column',
                    attributes: {
                        padding: '0'
                    },
                    children: [
                        {
                            id: 23,
                            type: 'mj-text',
                            textType: 'text',
                            attributes: {
                                padding: '0'
                            },
                            content: `<p style="text-align: center;"><span style="font-size: 12px;color: #333333;">${store.state.user.merchantDetail.address}</span></p>`
                        }
                    ]
                }
            ]
        },
        {
            //社交图标
            id: 23,
            type: 'mj-section',
            //块的类型
            sectionType: 'footer-social',
            //是否删除 1删除 0不删除
            isDelete: 0,
            attributes: {
                padding: '0',
                'background-color': '#F7F7F7'
            },
            children: [
                {
                    id: 24,
                    type: 'mj-column',
                    attributes: {
                        padding: '0',
                        align: 'center'
                    },
                    children: [
                        {
                            id: 25,
                            type: 'mj-text',
                            //内容为纯图片
                            textType: 'image',
                            attributes: {
                                'padding-top': '18px',
                                align: 'center'
                            },
                            content:
                                '<img src="https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_facebook.png" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" /><img src="https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_twitter.png" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" /><img src="https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/icon_instagram.png" width="28" height="28" alt="image" style="display:inline-block; margin:0 5px;" />'
                        }
                    ]
                }
            ]
        },
        {
            //unsuscribe
            id: 26,
            type: 'mj-section',
            sectionType: 'footer-unsuscribe',
            attributes: {
                padding: '0',
                'background-color': '#F7F7F7'
            },
            children: [
                {
                    id: 27,
                    type: 'mj-column',
                    attributes: {
                        padding: '0',
                        align: 'center'
                    },
                    children: [
                        {
                            id: 28,
                            type: 'mj-text',
                            attributes: {
                                'padding-top': '18px',
                                align: 'center'
                            },
                            content: `<p style="text-align: center;"><a href="${unsubscribeUrl}" target="_blank" style="font-size: 12px;color: #111111;text-decoration: underline;">Unsubscribe</a></p>`
                        }
                    ]
                }
            ]
        },
        {
            //底部logo
            id: 29,
            type: 'mj-section',
            sectionType: 'footer-logo',
            attributes: {
                padding: '0px',
                'background-color': '#F7F7F7'
            },
            children: [
                {
                    id: 30,
                    type: 'mj-column',
                    attributes: {
                        padding: '18px 0px'
                    },
                    children: [
                        {
                            id: 31,
                            type: 'mj-image',
                            attributes: {
                                src: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-icons/powered_by_front.png',
                                width: '173px',
                                height: '20px',
                                alt: 'logo',
                                padding: '0'
                            }
                        }
                    ]
                }
            ]
        }
    ];
}
