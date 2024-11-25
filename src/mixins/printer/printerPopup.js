/**
 *@author: Jarvan
 *@date: 2023-08-30 11:31:20
 *@description: 打印方案弹窗
 *@param:
 */
import { order_test_print_receipt } from '@/api/modules/printer';
import { mapState } from 'vuex';

export const printerPopup = {
    data() {
        return {
            testLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        //打印测试单
        orderTestPrintFun() {
            if (this.testLoading) {
                return;
            }
            this.$refs['BaseSetting'].validate((res) => {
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
                if ([1, 2, 5].includes(res.type)) {
                    //订单小票和后厨小票
                    params.orderTicketTemplate = this.getForegroundTemplate(res, this.submitParams.ticketConfig);
                    params.orderTicketTemplate.ticketConfig = this.submitParams.ticketConfig;
                    params.orderTicketTemplate.type = this.schemeDetail.type;
                } else if (res.type === 3) {
                    params.labelTicketTemplate = this.tagTemplate(res, this.submitParams.ticketConfig);
                    params.labelTicketTemplate.ticketConfig = this.submitParams.ticketConfig;
                    params.labelTicketTemplate.type = this.schemeDetail.type;
                    params.labelTicketTemplate.extendJson = this.submitParams.extendJson;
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
                    content: [modifierDom],
                    fontSize: this.fontSizeFun(config.modifier.size_1_0),
                    bold: config.modifier.bold,
                    child: []
                });
            }
            //就餐方式
            orderChannelSampleText = config.orderChannel.sampleText ? `[${config.orderChannel.sampleText}]` : '';

            return {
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
        //订单小票和后厨小票的测试单数据
        getForegroundTemplate(baseSet, config) {
            const { merchant, order, user, meal, note, expense, pay, footer, totalItems } = config;
            const { merchantDetail } = this;
            let defaultLangId = baseSet.languageIds[0];
            //堂食,在线订单,三方外卖
            let orderMsgType = this.$refs['Ticket'].orderMsgType;

            let orderTypeList = this.$refs['Ticket'].orderTypeList;
            let expense_diy_id = this.$refs['Ticket'].expense_diy_id;
            let zh_hans_id = this.$refs['Ticket'].zh_hans_id;
            let mealNameLanguageList = this.$refs['Ticket'].mealNameList;
            let selectLanguageList = this.$refs['Ticket'].selectLanguageList;

            let expenseZhHans = `font-size:${this.fontSizeFun(expense[`size_1_${zh_hans_id}`])}px`;
            let expenseDiy = `font-size:${this.fontSizeFun(expense[`size_1_${expense_diy_id}`])}px`;
            //就餐方式
            let diningOptionDom = '';
            //底部的就餐方式DOM
            let footerDiningDom = '';
            //就餐方式
            orderTypeList.map((item) => {
                let fontSize = this.fontSizeFun(order[`size_1_${item.id}`]);
                diningOptionDom = diningOptionDom + `<span style="font-size:${fontSize}px">${item.label}</span>`;
                if (config?.footer) {
                    let size = this.fontSizeFun(config?.footer.size_2_0);
                    footerDiningDom = footerDiningDom + `<span style="font-size:${size}px">${item.label}</span>`;
                }
            });
            if (!diningOptionDom) {
                diningOptionDom = `<span style="font-size:${this.fontSizeFun(order[`size_1_${expense_diy_id}`])}px">Delivery</span>`;
            }
            if (!footerDiningDom) {
                footerDiningDom = `<span style="font-size:${this.fontSizeFun(config.footer.size_2_0)}px">Delivery</span>`;
            }
            //小计
            let subtotal = '';
            let redeem = '';
            let coupon = '';
            let tip = '';
            let packaging = '';
            let delivery = '';
            let convenience = '';
            let otherFee = '';
            let total = '';
            let service = '';
            let processingFee = '';
            //后厨小票的数量总计
            let totalItemsText = '';

            selectLanguageList.map((item, index) => {
                if (index > 1) {
                    return;
                }
                if (item.code === 'zh_hans') {
                    subtotal = subtotal + `<span style="${expenseZhHans}">小计</span>`;
                    redeem = redeem + `<span style="${expenseZhHans}">积分抵现</span>`;
                    //三方外卖
                    if (orderMsgType === 3) {
                        coupon = coupon + `<span style="${expenseZhHans}">优惠金额</span>`;
                    } else {
                        coupon = coupon + `<span style="${expenseZhHans}">优惠券</span>`;
                    }
                    tip = tip + `<span style="${expenseZhHans}">小费</span>`;
                    packaging = packaging + `<span style="${expenseZhHans}">打包费</span>`;
                    service = service + `<span style="${expenseZhHans}">服务费</span>`;
                    delivery = delivery + `<span style="${expenseZhHans}">配送费</span>`;
                    convenience = convenience + `<span style="${expenseZhHans}">平台费</span>`;
                    otherFee = otherFee + `<span style="${expenseZhHans}">信用卡手续费</span>`;
                    total = total + `<span style="font-size:${this.fontSizeFun(expense[`size_2_${zh_hans_id}`])}px;font-weight: 700;">总计</span>`;
                    processingFee = processingFee + `<span style="${expenseZhHans}">POS刷卡手续费</span>`;
                    if (baseSet.type === 2) {
                        totalItemsText = totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems[`size_1_${zh_hans_id}`])}px;font-weight: 700;">数量合计</span>`;
                    }
                } else {
                    subtotal = subtotal + `<span style="${expenseDiy}">subtotal</span>`;
                    redeem = redeem + `<span style="${expenseDiy}">Redeem Points</span>`;
                    if (orderMsgType === 3) {
                        coupon = coupon + `<span style="${expenseDiy}">Discount Amount</span>`;
                    } else {
                        coupon = coupon + `<span style="${expenseDiy}">Coupon Code</span>`;
                    }
                    tip = tip + `<span style="${expenseDiy}">Tip</span>`;
                    packaging = packaging + `<span style="${expenseDiy}">Packaging</span>`;
                    service = service + `<span style="${expenseZhHans}">Service Charge</span>`;
                    delivery = delivery + `<span style="${expenseDiy}">Delivery</span>`;
                    convenience = convenience + `<span style="${expenseDiy}">Other Fee</span>`;
                    otherFee = otherFee + `<span style="${expenseDiy}">Total</span>`;
                    total = total + `<span style="font-size:${this.fontSizeFun(expense[`size_2_${expense_diy_id}`])}px;font-weight: 700;">Total</span>`;
                    processingFee = processingFee + `<span style="${expenseZhHans}">Processing Fee</span>`;
                    if (baseSet.type === 2) {
                        totalItemsText = totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems[`size_1_${expense_diy_id}`])}px;font-weight: 700;">Total Items</span>`;
                    }
                }
            });
            //数量合计
            let totalItemsContentList = null;
            if (totalItems?.showPart && baseSet.type === 2) {
                totalItemsContentList = [
                    {
                        content: [totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems.size_1_0)}px;font-weight: 700;">:6</span>`],
                        fontSize: this.fontSizeFun(totalItems.size_1_0),
                        bold: 700
                    }
                ];
            }

            let orderChannel = 1;
            let customerContentList = null;
            let orderAmountContentList = null;
            let orderNumberContentList = [
                {
                    content: ['Order Number:', '202212310835001'],
                    fontSize: this.fontSizeFun(footer[`size_1_${defaultLangId}`]),
                    bold: 400
                }
            ];
            //取餐时间的label
            let pickUpTime = selectLanguageList[0].code === 'zh_hans' ? 'Customer PickUp Time' : '顾客取餐时间';
            if (orderMsgType === 1) {
                orderChannel = 55;
                orderAmountContentList = [
                    {
                        content: [subtotal, '$12.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [`<span style="${expenseZhHans}">Tax</span>`, '$1.68'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [tip, '$2.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [processingFee, '$3.10'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [total, '$72.38'],
                        fontSize: this.fontSizeFun(expense.size_2_0),
                        bold: 700
                    }
                ];
            } else if (orderMsgType === 2) {
                orderAmountContentList = [
                    {
                        content: [subtotal, '$12.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [redeem, '-$2.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [coupon, '-$2.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [`<span style="${expenseZhHans}">Tax(8%)</span>`, '$1.68'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [tip, '$2.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [packaging, '$1.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [delivery, '$3.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [convenience, '$3.10'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [otherFee, '$3.10'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [total, '$72.38'],
                        fontSize: this.fontSizeFun(expense.size_2_0),
                        bold: 700
                    }
                ];
                customerContentList = [
                    {
                        content: [pickUpTime],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['12/8/24 7:58 PM'],
                        fontSize: this.fontSizeFun(user.size_2_0),
                        bold: 700
                    },
                    {
                        content: ['Chance Smith'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['987-654-3210'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['987 Blessing Dr, Atlanta, GA 98760'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    }
                ];
            } else if (orderMsgType === 3) {
                //三方外卖
                orderChannel = -1;
                orderNumberContentList.push({
                    content: ['Channel Order Number:', '202212310835001'],
                    fontSize: this.fontSizeFun(footer[`size_1_${defaultLangId}`]),
                    bold: 400
                });
                customerContentList = [
                    {
                        content: [pickUpTime],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['12/8/24 7:58 PM'],
                        fontSize: this.fontSizeFun(user.size_2_0),
                        bold: 700
                    },
                    {
                        content: ['Chance Smith (Customer Note)'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['+1 987-654-3210'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['aimmez@zbspos.com'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['(FrontEats)'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['987 Blessing Dr, Atlanta, GA 98760 (Extra Address Info)'],
                        fontSize: this.fontSizeFun(user.size_1_0),
                        bold: 400
                    }
                ];
                orderAmountContentList = [
                    { content: [subtotal, '$12.00'], fontSize: 24, bold: 400 },
                    { content: [coupon, '-$2.00'], fontSize: 24, bold: 400 },
                    { content: [`<span style="${expenseZhHans}">Tax</span>`, '$1.68'], fontSize: 24, bold: 400 },
                    {
                        content: [tip, '$2.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [packaging, '$1.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [service, '$1.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [delivery, '$3.00'],
                        fontSize: this.fontSizeFun(expense.size_1_0),
                        bold: 400
                    },
                    {
                        content: [total, '$72.38'],
                        fontSize: this.fontSizeFun(expense.size_2_0),
                        bold: 700
                    }
                ];
            }
            //商家联顾客联
            let merchantCustomerList = [];
            if (baseSet.type === 1) {
                let textCopy = '';
                if (footer.merchantCopy) {
                    textCopy = 'Merchant Copy';
                } else if (footer.customerCopy) {
                    textCopy = 'Customer Copy';
                }
                merchantCustomerList = [
                    {
                        content: [textCopy],
                        fontSize: this.fontSizeFun(footer.size_2_0),
                        bold: 700
                    }
                ];
            }
            //底部就餐方式
            let diningList = [];
            if (baseSet.type === 2) {
                diningList = [
                    {
                        content: [footerDiningDom],
                        fontSize: this.fontSizeFun(config.printName.size_1_0),
                        bold: 700
                    }
                ];
            }
            //渠道名称
            let orderingChannelText = null;
            if (orderChannel === 55) {
                orderingChannelText = 'DINEIN';
            } else if (orderMsgType === 2) {
                orderingChannelText = selectLanguageList[0].code === 'zh_hans' ? '在线点餐' : 'Online';
            } else if (orderMsgType === 3) {
                orderingChannelText = 'UberEats';
            }
            let mockData = {
                emailInfo: '',
                updateInfo: '',
                merchantInfo: {
                    block: {
                        lineSpace: merchant.lineSpacing
                    },
                    logo: merchantDetail.logo,
                    contentList: [
                        {
                            content: [merchantDetail.merchantName],
                            fontSize: this.fontSizeFun(merchant.size_2_0),
                            bold: 700
                        },
                        {
                            content: [merchantDetail.address],
                            fontSize: this.fontSizeFun(merchant.size_1_0),
                            bold: 400
                        },
                        {
                            content: [merchantDetail.concatMobile],
                            fontSize: this.fontSizeFun(merchant.size_1_0),
                            bold: 400
                        }
                    ]
                },
                orderInfo: {
                    block: {
                        lineSpace: order.lineSpacing
                    },
                    isPosPay: 0,
                    orderType: 1,
                    payType: 2,
                    orderChannel: orderChannel,
                    orderTime: {
                        content: ['12/8/2022 7:58:11 AM'],
                        fontSize: this.fontSizeFun(order.size_1_0),
                        bold: 400
                    },
                    //单号
                    orderNumber: {
                        content: ['#1'],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    },
                    //就餐方式
                    diningOption: {
                        content: [diningOptionDom],
                        fontSize: this.fontSizeFun(order[`size_1_${defaultLangId}`]),
                        bold: 400
                    },
                    //服务员
                    server: {
                        content: ['TomTom'],
                        fontSize: this.fontSizeFun(order.size_1_0),
                        bold: 400
                    },
                    //就餐人数
                    guests: {
                        content: ['1'],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    },
                    //桌号
                    table: {
                        content: ['S2'],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    },
                    //台牌号
                    plate: {
                        content: ['台牌号'],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    },
                    //取餐码
                    confirmationNumber: {
                        content: [orderMsgType === 3 ? 'U032321' : 'P0001'],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    },
                    //渠道名称
                    orderingChannel: {
                        content: [orderingChannelText],
                        fontSize: this.fontSizeFun(order[`size_2_${expense_diy_id}`]),
                        bold: 700
                    },
                    // 如果orderingChannel为空，则取该字段(非三方外卖显示用餐方式)
                    orderingChannelDiningOption: {
                        content: [],
                        fontSize: this.fontSizeFun(order.size_2_0),
                        bold: 700
                    }
                },
                //后厨小票才有数量总计
                totalItemsInfo: {
                    block: {
                        lineSpace: totalItems?.lineSpacing || 3
                    },
                    contentList: totalItemsContentList
                },
                customerInfo: {
                    block: {
                        lineSpace: user.lineSpacing
                    },
                    contentList: customerContentList
                },
                mealInfo: {
                    block: {
                        lineSpace: meal.lineSpacing
                    },
                    contentList: this.mealContentList(mealNameLanguageList, meal, defaultLangId)
                },
                orderNoteInfo: {
                    block: {
                        lineSpace: note.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['Note：no utensil needed, thank you.'],
                            fontSize: this.fontSizeFun(note.size_1_0),
                            bold: 400
                        }
                    ]
                },
                orderAmountInfo: {
                    block: {
                        lineSpace: expense.lineSpacing
                    },
                    contentList: orderAmountContentList
                },
                cardCashPriceInfo: {
                    block: {
                        lineSpace: expense.lineSpacing
                    },
                    contentList: [1, 3].includes(orderMsgType)
                        ? []
                        : [
                              {
                                  content: ['Card Price', '$42.20'],
                                  fontSize: this.fontSizeFun(expense.size_2_0),
                                  bold: 400
                              },
                              {
                                  content: ['Cash Price', '$42.20'],
                                  fontSize: this.fontSizeFun(expense.size_2_0),
                                  bold: 400
                              }
                          ]
                },
                tradeInfo: {
                    block: {
                        lineSpace: pay.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['Card(****9087)', '$25.00'],
                            fontSize: this.fontSizeFun(pay[`size_1_${defaultLangId}`]),
                            bold: 400
                        },
                        {
                            content: ['Cash', '$30.00'],
                            fontSize: this.fontSizeFun(pay[`size_1_${defaultLangId}`]),
                            bold: 400
                        }
                    ]
                },
                tipInfo: {
                    block: {
                        lineSpace: pay.lineSpacing
                    },
                    contentList: [
                        {
                            content: ['Tip Suggestions'],
                            fontSize: this.fontSizeFun(pay.size_2_0),
                            bold: 700
                        },
                        {
                            content: ['18%:$20', 'Total:$60.00'],
                            fontSize: this.fontSizeFun(pay.size_1_0),
                            bold: 400
                        },
                        {
                            content: ['20%:$26', 'Total:$66.00'],
                            fontSize: this.fontSizeFun(pay.size_1_0),
                            bold: 400
                        },
                        {
                            content: ['22%:$30', 'Total:$70.00'],
                            fontSize: this.fontSizeFun(pay.size_1_0),
                            bold: 400
                        }
                    ]
                },
                barCode: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/common-files/template_brcode.png',
                orderNumberInfo: {
                    block: {
                        lineSpace: footer.lineSpacing
                    },
                    contentList: orderNumberContentList
                },
                footImageInfo: {
                    block: {
                        lineSpace: footer.lineSpacing
                    },
                    contentList: [
                        {
                            content: [footer.imageInstructions || ''],
                            fontSize: this.fontSizeFun(footer.size_1_0),
                            bold: 400
                        }
                    ]
                },
                footerInfo: {
                    block: {
                        lineSpace: footer.lineSpacing
                    },
                    contentList: [
                        {
                            content: [footer.bottomTextInstructions || ''],
                            fontSize: this.fontSizeFun(footer.size_2_0),
                            bold: 400
                        },
                        {
                            content: ['PAID'],
                            fontSize: this.fontSizeFun(footer.size_2_0),
                            bold: 400
                        },
                        ...merchantCustomerList,
                        ...diningList,
                        {
                            content: ['CHECK OUT', '07/31/2024 04:56 AM'],
                            fontSize: this.fontSizeFun(footer.size_1_0),
                            bold: 400
                        },
                        {
                            content: ['07/31/2024 04:56 AM', 'term'],
                            fontSize: this.fontSizeFun(footer.size_3_0),
                            bold: 400
                        }
                    ]
                }
            };
            //后厨
            if (baseSet.type === 2) {
                const { printName } = config;
                mockData.printerNameInfo = {
                    block: printName.lineSpacing,
                    contentList: [
                        {
                            content: ['Kitchen'],
                            fontSize: this.fontSizeFun(printName.size_1_0),
                            bold: 700
                        }
                    ]
                };
            }
            return mockData;
        },
        mealContentList(languageList, meal, defaultLangId) {
            let mealList = [
                {
                    quantity: 2,
                    mealName: '热白巧克力摩卡(大份)',
                    price: '$14.50',
                    modifierList: []
                },
                {
                    quantity: 2,
                    mealName: '热白巧克力摩卡(大份)',
                    price: '$15.50',
                    modifierList: [
                        {
                            quantity: 1,
                            zhHans: '豆浆',
                            en: 'milk',
                            price: '$0.50'
                        }
                    ]
                },
                {
                    quantity: 2,
                    mealName: '热白巧克力摩卡(大份)',
                    price: '$16.50',
                    note: 'Note: no spice',
                    modifierList: [
                        {
                            quantity: 1,
                            zhHans: '豆浆',
                            en: 'milk',
                            price: '$0.50'
                        },
                        {
                            quantity: 2,
                            zhHans: '咖啡冻',
                            en: 'coffee jelly',
                            price: '$1.00'
                        }
                    ]
                }
            ];
            //餐品
            let returnList = [];
            mealList.map((obj) => {
                let mealName = languageList[0].code === 'zh_hans' ? `${languageList[0].mealName}(大份)` : `${languageList[0].mealName}(Large)`;
                let content = [`<span style="font-size: ${this.fontSizeFun(meal.size_2_0)}px;">2</span>`, mealName, obj.price];
                let child = [];

                languageList.map((lang, index) => {
                    if (index > 0) {
                        let mealName = lang.code === 'zh_hans' ? `${lang.mealName}(大份)` : `${lang.mealName}(Large)`;
                        child.push({
                            content: ['', mealName, ''],
                            fontSize: this.fontSizeFun(meal[`size_2_${lang.id}`]),
                            bold: 400
                        });
                    }
                });
                meal.sortList.map((sort) => {
                    if (sort === 'note' && obj.note) {
                        child.push({
                            content: ['', 'Note:no spice', ''],
                            fontSize: this.fontSizeFun(meal.note_size),
                            bold: 700
                        });
                    } else if (sort === 'modifier') {
                        //口味加料
                        if (obj.modifierList?.length) {
                            obj.modifierList.map((modifier) => {
                                let text = `<span style="font-size:${this.fontSizeFun(meal.size_1_0)}px">+ ${modifier.quantity} *</span>`;
                                languageList.map((lang) => {
                                    if (lang.code === 'zh_hans') {
                                        text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">${modifier.zhHans}</span>`;
                                    } else {
                                        text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">${modifier.en}</span>`;
                                    }
                                });
                                //是否开启modifier单价
                                if (meal.modifierPrice) {
                                    text = text + `<span style="font-size:${this.fontSizeFun(meal.size_1_0)}px">($3)</span>`;
                                }
                                child.push({
                                    content: ['', text, `${modifier.price}`],
                                    fontSize: this.fontSizeFun(meal.size_1_0),
                                    bold: 400
                                });
                            });
                        }
                    }
                });
                returnList.push({
                    content,
                    fontSize: this.fontSizeFun(meal[`size_2_${defaultLangId}`]),
                    bold: 400,
                    child
                });
            });
            return returnList;
        },
        fontSizeFun(size) {
            return parseInt(size * 1.5);
        }
    }
};
