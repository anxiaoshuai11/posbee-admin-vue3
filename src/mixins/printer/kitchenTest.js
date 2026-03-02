/**
 *@author: Jarvan
 *@date: 2023-08-30 11:31:20
 *@description: 打印方案弹窗
 *@param:
 */
import { order_test_print_receipt } from '@/api/modules/printer';
import { mapState } from 'vuex';

export const kitchenTest = {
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
            this.$refs['BaseSetting'].saveBaseSettingData((res) => {
                if (!res) {
                    this.$message.error(this.$t('pleaseSetCurrentScheme'));
                    return;
                }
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
                //订单小票和后厨小票
                params.orderTicketTemplate = this.getForegroundTemplate(res, this.submitParams.ticketConfig);
                params.orderTicketTemplate.ticketConfig = this.submitParams.ticketConfig;
                params.orderTicketTemplate.type = this.schemeDetail.type;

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
        //订单小票和后厨小票的测试单数据
        getForegroundTemplate(baseSet, config) {
            const { merchant, order, user, meal, note, expense, pay, footer, totalItems, ooOrderType } = config;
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
                let fontSize = this.fontSizeFun(ooOrderType[`size_2_${item.id}`]);
                diningOptionDom = diningOptionDom + `<span style="font-size:${fontSize}px">${item.label}</span>`;
                if (config?.footer) {
                    let size = this.fontSizeFun(config?.footer.size_2_0);
                    footerDiningDom = footerDiningDom + `<span style="font-size:${size}px">${item.label}</span>`;
                }
            });
            if (!diningOptionDom && orderMsgType !== 1) {
                diningOptionDom = `<span style="font-size:${this.fontSizeFun(ooOrderType[`size_2_${expense_diy_id}`])}px">Delivery</span>`;
            }
            //staion的话要打印dinein
            if (orderMsgType === 1) {
                diningOptionDom = `<div style="font-size:${this.fontSizeFun(ooOrderType[`size_2_${expense_diy_id}`])}px;text-align: right;">Delivery</div>`;
            }
            if (!footerDiningDom) {
                footerDiningDom = `<span style="font-size:${this.fontSizeFun(config.footer.size_2_0)}px">Delivery</span>`;
            }
            //小计
            let subtotal = '';
            let redeem = '';
            let coupon = '';
            let tip = '';
            let overallDiscount = '';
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
                    overallDiscount = overallDiscount + `<span style="${expenseZhHans}">折扣</span>`;
                    packaging = packaging + `<span style="${expenseZhHans}">打包费</span>`;
                    service = service + `<span style="${expenseZhHans}">服务费</span>`;
                    delivery = delivery + `<span style="${expenseZhHans}">配送费</span>`;
                    convenience = convenience + `<span style="${expenseZhHans}">平台费</span>`;
                    otherFee = otherFee + `<span style="${expenseZhHans}">信用卡手续费</span>`;
                    total = total + `<span style="font-size:${this.fontSizeFun(expense[`size_2_${zh_hans_id}`])}px;font-weight: 700;">总计</span>`;
                    processingFee = processingFee + `<span style="${expenseZhHans}">POS刷卡手续费</span>`;
                    totalItemsText = totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems[`size_1_${zh_hans_id}`])}px;font-weight: 700;">数量合计</span>`;
                } else {
                    subtotal = subtotal + `<span style="${expenseDiy}">subtotal</span>`;
                    redeem = redeem + `<span style="${expenseDiy}">Redeem Points</span>`;
                    if (orderMsgType === 3) {
                        coupon = coupon + `<span style="${expenseDiy}">Discount Amount</span>`;
                    } else {
                        coupon = coupon + `<span style="${expenseDiy}">Coupon Code</span>`;
                    }
                    tip = tip + `<span style="${expenseDiy}">Tip</span>`;
                    overallDiscount = overallDiscount + `<span style="${expenseZhHans}">Discount</span>`;
                    packaging = packaging + `<span style="${expenseDiy}">Packaging</span>`;
                    service = service + `<span style="${expenseZhHans}">Service Charge</span>`;
                    delivery = delivery + `<span style="${expenseDiy}">Delivery</span>`;
                    convenience = convenience + `<span style="${expenseDiy}">Other Fee</span>`;
                    otherFee = otherFee + `<span style="${expenseDiy}">Total</span>`;
                    total = total + `<span style="font-size:${this.fontSizeFun(expense[`size_2_${expense_diy_id}`])}px;font-weight: 700;">Total</span>`;
                    processingFee = processingFee + `<span style="${expenseZhHans}">Processing Fee</span>`;
                    totalItemsText = totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems[`size_1_${expense_diy_id}`])}px;font-weight: 700;">Total Items</span>`;
                }
            });
            //门店信息
            let merchantInfoList = [];

            if (merchant.name) {
                merchantInfoList.push({
                    content: [merchantDetail.merchantName],
                    fontSize: this.fontSizeFun(merchant.size_2_0),
                    bold: 700
                });
            }
            if (merchant.address) {
                merchantInfoList.push({
                    content: [merchantDetail.address],
                    fontSize: this.fontSizeFun(merchant.size_1_0),
                    bold: 400
                });
            }
            if (merchant.mobile) {
                merchantInfoList.push({
                    content: [merchantDetail.concatMobile],
                    fontSize: this.fontSizeFun(merchant.size_1_0),
                    bold: 400
                });
            }
            //数量合计
            let totalItemsContentList = null;
            if (totalItems?.showPart) {
                totalItemsContentList = [
                    {
                        content: [totalItemsText + `<span style="font-size:${this.fontSizeFun(totalItems.size_1_0)}px;font-weight: 700;">:6</span>`],
                        fontSize: this.fontSizeFun(totalItems.size_1_0),
                        bold: 700
                    }
                ];
            }

            let orderChannel = 1;
            //联系信息
            let customerContentList = [];
            let orderAmountContentList = [];
            let orderNumberContentList = [
                {
                    content: ['Order Number:', '202212310835001'],
                    fontSize: this.fontSizeFun(footer[`size_1_${defaultLangId}`]),
                    bold: 400
                }
            ];
            //取餐时间的label
            let pickUpTime = selectLanguageList[0].code === 'zh_hans' ? '顾客取餐时间' : 'Customer PickUp Time';

            if (config.user?.mealPickupTime) {
                customerContentList = [
                    {
                        content: [pickUpTime],
                        fontSize: this.fontSizeFun(config.user.size_1_0),
                        bold: 400
                    },
                    {
                        content: ['12/8/24 7:58 PM'],
                        fontSize: this.fontSizeFun(config.user.size_2_0),
                        bold: 700
                    }
                ];
            }
            if (config.user?.userName) {
                customerContentList.push({
                    content: [orderMsgType === 3 ? 'Chance Smith (Customer Note)' : 'Chance Smith'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
            }
            if (config.user?.mobile) {
                customerContentList.push({
                    content: [orderMsgType === 3 ? '+1 987-654-3210' : '987-654-3210'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
            }
            //邮箱
            if (orderMsgType === 3) {
                customerContentList.push({
                    content: ['aimmez@zbspos.com'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
                customerContentList.push({
                    content: ['(FrontEats)'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
            }
            if (config.user?.address) {
                customerContentList.push({
                    content: [orderMsgType === 3 ? '987 Blessing Dr, Atlanta, GA 98760 (Extra Address Info)' : '987 Blessing Dr, Atlanta, GA 98760'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
            }
            if (config.user?.deliveryDistance) {
                customerContentList.push({
                    content: ['[ 2.15miles ]'],
                    fontSize: this.fontSizeFun(config.user.size_1_0),
                    bold: 400
                });
            }
            //价格信息
            //小计
            if (expense.smallTotal && [1, 2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [subtotal, '$12.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //积分抵现
            if (expense.discountAmount && [2].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [redeem, '-$2.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //三方外卖的积分抵现是优惠金额
            if (expense.discountAmount && [3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [coupon, '-$2.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //优惠券
            if (expense.couponDiscountPrice && [2].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [coupon, '-$2.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //税收
            if (expense.tax && [2].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [`<span style="${expenseZhHans}">Tax(8%)</span>`, '$1.68'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            if (expense.tax && [1, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [`<span style="${expenseZhHans}">Tax</span>`, '$1.68'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            if (expense.overallDiscount && [1, 2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [overallDiscount, '-$1.20'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            if (expense.tip && [1, 2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [tip, '$2.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //打包费
            if (expense.boxFee && [2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [packaging, '$1.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            if (expense.serviceFee && [1, 2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [service, '$1.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            if (expense.transactionFee && [1].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [processingFee, '$3.10'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }

            //配送费
            if (expense.deliveryFee && [2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [delivery, '$3.00'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //平台费
            if (expense.convFee && [2].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [convenience, '$3.10'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //信用卡手续费
            if (expense.transactionFee && [2].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [otherFee, '$3.10'],
                    fontSize: this.fontSizeFun(expense.size_1_0),
                    bold: 400
                });
            }
            //总计
            if (expense.subTotal && [1, 2, 3].includes(orderMsgType)) {
                orderAmountContentList.push({
                    content: [total, '$72.38'],
                    fontSize: this.fontSizeFun(expense.size_2_0),
                    bold: 700
                });
            }

            if (orderMsgType === 1) {
                orderChannel = 55;
            } else if (orderMsgType === 3) {
                //三方外卖
                orderChannel = -1;
                orderNumberContentList.push({
                    content: ['Channel Order Number:', '202212310835001'],
                    fontSize: this.fontSizeFun(footer[`size_1_${defaultLangId}`]),
                    bold: 400
                });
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
            let diningList = [
                {
                    content: [footerDiningDom],
                    fontSize: this.fontSizeFun(config.printName.size_1_0),
                    bold: 700
                }
            ];
            //渠道名称
            let orderingChannelText = null;
            if (orderChannel === 55) {
                orderingChannelText = 'Delivery';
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
                    contentList: merchantInfoList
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
                        fontSize: this.fontSizeFun(config.createTime.size_1_0),
                        bold: 400,
                        lineSpace: config.createTime.lineSpacing
                    },
                    //单号
                    orderNumber: {
                        content: ['#1'],
                        fontSize: this.fontSizeFun(config.orderSort.size_2_0),
                        bold: 700,
                        lineSpace: config.orderSort.lineSpacing
                    },
                    //就餐方式
                    diningOption: {
                        content: [diningOptionDom],
                        fontSize: this.fontSizeFun(config.ooOrderType[`size_2_${defaultLangId}`]) || 24,
                        bold: 400,
                        lineSpace: config.ooOrderType.lineSpacing
                    },
                    //服务员
                    server: {
                        content: ['TomTom'],
                        fontSize: this.fontSizeFun(config.server.size_1_0),
                        bold: 400,
                        lineSpace: config.server.lineSpacing
                    },
                    //就餐人数
                    guests: {
                        content: ['1'],
                        fontSize: this.fontSizeFun(config.tableInfo.size_2_0),
                        bold: 700,
                        lineSpace: config.tableInfo.lineSpacing
                    },
                    //桌号
                    table: {
                        content: ['S2'],
                        fontSize: this.fontSizeFun(config.tableInfo.size_2_0),
                        bold: 700,
                        lineSpace: config.tableInfo.lineSpacing
                    },
                    //台牌号
                    plate: {
                        content: ['台牌号'],
                        fontSize: this.fontSizeFun(config.tableInfo.size_2_0),
                        bold: 700,
                        lineSpace: config.tableInfo.lineSpacing
                    },
                    //取餐码
                    confirmationNumber: {
                        content: [orderMsgType === 3 ? 'U032321' : 'P0001'],
                        fontSize: this.fontSizeFun(config.ticketNum.size_2_0),
                        bold: 700,
                        lineSpace: config.ticketNum.lineSpacing
                    },
                    //渠道名称
                    orderingChannel: {
                        content: orderMsgType === 1 ? [] : [orderingChannelText],
                        fontSize: this.fontSizeFun(config.ooChannel[`size_1_${expense_diy_id}`]),
                        bold: 700,
                        lineSpace: config.ooChannel.lineSpacing
                    },
                    // 如果orderingChannel为空，则取该字段(非三方外卖显示用餐方式)
                    orderingChannelDiningOption: {
                        content: orderMsgType === 1 ? [orderingChannelText] : [],
                        fontSize: this.fontSizeFun(config.orderType[`size_2_${defaultLangId}`]),
                        bold: 700,
                        lineSpace: config.orderType.lineSpacing
                    }
                },
                orderLocatorInfo: {
                    block: {
                        lineSpace: config.orderLocator.lineSpacing
                    },
                    contentList: [
                        {
                            bold: 400,
                            content: [selectLanguageList[0].code === 'zh_hans' ? '号码牌' : 'Order Locator'],
                            fontSize: this.fontSizeFun(config.orderLocator.size_1_0)
                        },
                        {
                            bold: 700,
                            content: ['48'],
                            fontSize: this.fontSizeFun(config.orderLocator.size_2_0)
                        }
                    ]
                },
                deviceNameInfo: {
                    block: {
                        lineSpace: config.deviceName.lineSpacing
                    },
                    contentList: [
                        {
                            bold: 700,
                            content: ['Kiosk(8888)'],
                            fontSize: this.fontSizeFun(config.deviceName.size_1_0)
                        }
                    ]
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
                            content: ['Note：This is a customer note.'],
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
                            fontSize: this.fontSizeFun(footer.size_4_0),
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
                let content = [];
                let child = [];
                if (meal.quantity) {
                    content.push(obj.quantity);
                }
                if (meal.mealName) {
                    content.push(mealName);
                }
                if (meal.mealPrice) {
                    content.push(obj.price);
                }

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
                            let specialRequirementsText = '';
                            obj.modifierList.map((modifier, modIndex) => {
                                let text = `<span style="font-size:${this.fontSizeFun(meal.size_1_0)}px">+ ${modifier.quantity} *</span>`;
                                languageList.map((lang) => {
                                    if (lang.code === 'zh_hans') {
                                        text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">${modifier.zhHans}</span>`;
                                        //最后一个口味加料
                                        if (modIndex === obj.modifierList.length - 1) {
                                            //特殊需求是否按层级
                                            if (meal.specialRequirements === 1) {
                                                if (!specialRequirementsText) {
                                                    specialRequirementsText = `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">+ 2 *特殊要求</span>`;
                                                } else {
                                                    specialRequirementsText =
                                                        specialRequirementsText + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px"> / +2*特殊要求</span>`;
                                                }
                                            } else {
                                                text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px"> / +2*特殊要求</span>`;
                                            }
                                        }
                                    } else {
                                        text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">${modifier.en}</span>`;
                                        //最后一个口味加料
                                        if (modIndex === obj.modifierList.length - 1) {
                                            //特殊需求是否按层级
                                            if (meal.specialRequirements === 1) {
                                                if (!specialRequirementsText) {
                                                    specialRequirementsText = `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px">+ 2 *Special Request</span>`;
                                                } else {
                                                    specialRequirementsText =
                                                        specialRequirementsText + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px"> / +2*Special Request</span>`;
                                                }
                                            } else {
                                                text = text + `<span style="font-size:${this.fontSizeFun(meal[`size_1_${lang.id}`])}px"> / +2*Special Request</span>`;
                                            }
                                        }
                                    }
                                });
                                //是否开启modifier单价
                                if (meal.modifierPrice) {
                                    text = text + `<span style="font-size:${this.fontSizeFun(meal.size_1_0)}px">($3)</span>`;
                                }
                                let modifierChild = null;
                                //特殊需求是否按层级
                                if (modIndex === obj.modifierList.length - 1) {
                                    if (meal.specialRequirements === 1) {
                                        let specRequireContent = [];
                                        if (meal.quantity) {
                                            specRequireContent.push(specialRequirementsText);
                                        }
                                        if (meal.mealPrice) {
                                            specRequireContent.push('$1.00');
                                        }
                                        modifierChild = [
                                            {
                                                content: specRequireContent,
                                                fontSize: this.fontSizeFun(meal.size_1_0),
                                                bold: meal.modifierStyles === 1 ? 700 : 400,
                                                backgroundColor: meal.modifierStyles
                                            }
                                        ];
                                    }
                                }

                                child.push({
                                    content: ['', text, `${modifier.price}`],
                                    fontSize: this.fontSizeFun(meal.size_1_0),
                                    bold: meal.modifierStyles === 1 ? 700 : 400,
                                    backgroundColor: meal.modifierStyles,
                                    child: modifierChild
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
            size = size || 20;
            return parseInt(size * 1.5);
        }
    }
};
