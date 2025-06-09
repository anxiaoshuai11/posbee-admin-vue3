/**
 *@author: Jarvan
 *@date: 2023-08-30 11:31:20
 *@description: 打印方案弹窗
 *@param:
 */
import { order_test_print_receipt } from '@/api/modules/printer';
import { mapState } from 'vuex';

export const LabelTest = {
    data() {
        return {
            testLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['bubbleTeaMachineSetting'])
    },
    methods: {
        //打印测试单
        orderTestPrintFun() {
            if (this.testLoading) {
                return;
            }
            this.$refs['BaseSetting'].saveBaseSettingData((res) => {
                this.testLoading = true;
                //判断是否关联了打印机
                if (!this.schemeDetail.printerIp) {
                    this.errorPrintModal();
                    return;
                }
                if (!this.submitParams?.ticketConfig) {
                    this.$message.error(this.$t('getRConfigFail'));
                    this.testLoading = false;
                    return;
                }

                let params = {
                    merchantId: this.merchantDetail.merchantId,
                    orderId: 0,
                    schemeId: this.schemeDetail.id,
                    ticketConfig: JSON.stringify({
                        ...res,
                        ticketConfig: this.submitParams.ticketConfig
                    })
                };
                params.labelTicketTemplate = this.tagTemplate(res, this.submitParams.ticketConfig);
                params.labelTicketTemplate.ticketConfig = this.submitParams.ticketConfig;
                params.labelTicketTemplate.type = this.schemeDetail.type;
                params.labelTicketTemplate.extendJson = this.submitParams.extendJson;
                //奶茶机关闭，则测试单不打印二维码
                if (this.bubbleTeaMachineSetting?.isOpen === 0 && params.labelTicketTemplate.ticketConfig.hasOwnProperty('qrCode')) {
                    params.labelTicketTemplate.ticketConfig.qrCode.showPart = false;
                }

                order_test_print_receipt(params)
                    .then((res) => {
                        if (res) {
                            this.queryTestPrintResult();
                        } else {
                            this.errorPrintModal();
                        }
                    })
                    .catch((_) => {
                        this.errorPrintModal();
                    });
            });
        },
        queryTestPrintResult() {
            let count = 0;
            let interval = null;
            interval = setInterval(() => {
                count++;
                if (count > 4) {
                    this.testLoading = false;
                    this.errorPrintModal();
                    interval && clearInterval(interval);
                } else {
                    //查询
                    this.$store
                        .dispatch('printer/testPrintResult')
                        .then((res) => {
                            if (!res) {
                                return;
                            }
                            //打印成功
                            this.$message.success();
                            interval && clearInterval(interval);
                        })
                        .finally(() => {
                            this.testLoading = false;
                        });
                }
            }, 3000);
        },

        errorPrintModal() {
            this.testLoading = false;
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('checkPlease'),
                content: this.$t('printErrPrompt'),
                confirmCallback: ({ hideModal }) => {
                    hideModal();
                }
            });
        },
        //客户信息
        getUserInfoText(userInfo) {
            //显示手机号后四位
            if (userInfo?.rule?.value === 1 && userInfo.sampleText) {
                const lastStr = userInfo.sampleText.slice(-4);
                if (/^\d+$/.test(lastStr)) {
                    return `${userInfo.sampleText.slice(0, -4)}(${lastStr})`;
                }
            }
            return userInfo.sampleText;
        },
        //标签小票的测试单数据
        tagTemplate(baseSet, config) {
            let orderTypeDom = '';
            let mealNameDom = '';
            let orderChannelSampleText = '';

            config.orderType?.languageIds?.map((item) => {
                let fontSize = this.fontSizeFun(config.orderType[`size_1_${item.id}`]);
                orderTypeDom = orderTypeDom + `<span style="font-size: ${fontSize}px;">${item.sampleText}</span>`;
            });
            config.mealName?.languageIds?.map((item) => {
                let fontSize = this.fontSizeFun(config.mealName[`size_1_${item.id}`]);
                mealNameDom = mealNameDom + `<span style="font-size: ${fontSize}px;">${item.sampleText}</span>`;
            });

            //口味加料
            let modifierContentList = [];
            if (config.modifier?.isLineShow && this.$refs['Ticket']?.isLineShowList) {
                //口味加料每个项目一行
                this.$refs['Ticket']?.isLineShowList?.map((item) => {
                    modifierContentList.push({
                        content: [item.modifierText],
                        fontSize: this.fontSizeFun(config.modifier[`size_1_${item.id}`]),
                        bold: config.modifier.bold,
                        child: []
                    });
                });
            } else {
                let modifierDom = '';
                this.$refs['Ticket']?.isLineShowList?.map((item) => {
                    let fontSize = this.fontSizeFun(config.modifier[`size_1_${item.id}`]);
                    modifierDom = modifierDom + `<span style="font-size: ${fontSize}px;">${item.modifierText}</span>`;
                });
                modifierContentList.push({
                    content: [`[${modifierDom}]`],
                    fontSize: this.fontSizeFun(config.modifier.size_1_0),
                    bold: config.modifier.bold,
                    child: []
                });
            }
            //就餐方式
            orderChannelSampleText = config.orderChannel.sampleText ? `[${config.orderChannel.sampleText}]` : '';

            return {
                qrCode: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-files/bubble_tea_code.png',
                merchantNameInfo: {
                    block: {
                        lineSpace: config.merchantName.lineSpacing
                    },
                    contentList: [
                        {
                            content: [this.merchantDetail.merchantName],
                            fontSize: this.fontSizeFun(config.merchantName.size_1_0),
                            bold: config.merchantName.bold,
                            child: []
                        }
                    ]
                },
                mealQuantityInfo: {
                    block: {
                        lineSpace: config.mealQuantity.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['1/3'],
                            fontSize: this.fontSizeFun(config.mealQuantity.size_1_0),
                            bold: config.mealQuantity.bold,
                            child: []
                        }
                    ]
                },
                userInfo: {
                    block: {
                        lineSpace: config.userInfo.lineSpacing
                    },
                    contentList: [
                        {
                            content: [this.getUserInfoText(config.userInfo)],
                            fontSize: this.fontSizeFun(config.userInfo.size_1_0),
                            bold: config.userInfo.bold,
                            child: []
                        }
                    ]
                },
                orderSortInfo: {
                    block: {
                        lineSpace: config.orderSort.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['#8'],
                            fontSize: this.fontSizeFun(config.orderSort.size_1_0),
                            bold: config.orderSort.bold,
                            child: []
                        }
                    ]
                },
                createTimeInfo: {
                    block: {
                        lineSpace: config.createTime.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['08/18 7:58AM'],
                            fontSize: this.fontSizeFun(config.createTime.size_1_0),
                            bold: config.createTime.bold,
                            child: []
                        }
                    ]
                },
                orderTypeInfo: {
                    block: {
                        lineSpace: config.orderType.lineSpacing
                    },
                    contentList: [
                        {
                            content: [orderTypeDom],
                            fontSize: this.fontSizeFun(config.orderType.size_1_0),
                            bold: config.orderType.bold,
                            child: []
                        }
                    ]
                },
                orderChannelInfo: {
                    block: {
                        lineSpace: config.orderChannel.lineSpacing
                    },
                    contentList: [
                        {
                            content: [orderChannelSampleText],
                            fontSize: this.fontSizeFun(config.orderChannel.size_1_0),
                            bold: config.orderChannel.bold,
                            child: []
                        }
                    ]
                },
                tableNoInfo: {
                    block: {
                        lineSpace: config.tableNo.lineSpacing
                    },
                    contentList: [
                        {
                            content: [config.tableNo.sampleText],
                            fontSize: this.fontSizeFun(config.tableNo.size_1_0),
                            bold: config.tableNo.bold,
                            child: []
                        }
                    ]
                },
                mealNameInfo: {
                    block: {
                        lineSpace: config.mealName.lineSpacing
                    },
                    contentList: [
                        {
                            content: [mealNameDom],
                            fontSize: this.fontSizeFun(config.mealName.size_1_0),
                            bold: config.mealName.bold,
                            child: []
                        }
                    ]
                },
                modifierInfo: {
                    block: {
                        lineSpace: config.modifier.lineSpacing
                    },
                    contentList: modifierContentList
                },
                orderNoteInfo: {
                    block: {
                        lineSpace: config.orderNote.lineSpacing
                    },
                    contentList: [
                        {
                            content: [config.orderNote.sampleText],
                            fontSize: this.fontSizeFun(config.orderNote.size_1_0),
                            bold: config.orderNote.bold,
                            child: []
                        }
                    ]
                }
            };
        },
        fontSizeFun(size) {
            return parseInt(size * 1.5);
        }
    }
};
