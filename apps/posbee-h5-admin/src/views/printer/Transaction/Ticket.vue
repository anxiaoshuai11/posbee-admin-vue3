<template>
    <div class="ticket" @click.stop>
        <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 160px)">
            <div class="canvas cursor-pointer">
                <div :style="`height: ${(other.topBlank + 1) * 20}px`"></div>
                <div class="canvas--merchant" :class="activeFun(merchant)" v-if="merchant.showPart" @click="selectPartFun('merchant')">
                    <img class="canvas--merchant-logo" v-if="merchant.logo" :src="merchantLogo" alt="" />
                    <div class="canvas--merchant-name" :style="setFontSize(merchant.size_2_0, merchant)" v-show="merchant.name">
                        {{ merchantDetail.merchantName }}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0, merchant)" v-show="merchant.address">
                        {{ merchantDetail.address }}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0, merchant)" v-show="merchant.mobile">
                        {{ merchantDetail.concatMobile }}
                    </div>
                </div>
                <svg v-if="merchant.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div v-if="order.showPart">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div
                                v-if="orderSort.showPart"
                                :style="setFontSize(orderSort.size_2_0, orderSort)"
                                class="font-weight-bolder"
                                :class="activeFun(orderSort)"
                                @click="selectPartFun('orderSort')"
                            >
                                #1
                            </div>
                        </div>
                        <div
                            v-if="channel.showPart"
                            :style="setFontSize(channel[`size_2_${expense_diy_id}`], channel)"
                            class="font-weight-bolder"
                            :class="activeFun(channel)"
                            @click="selectPartFun('channel')"
                        >
                            Delivery
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div v-if="createTime.showPart" :style="setFontSize(createTime.size_1_0, createTime)" :class="activeFun(createTime)" @click="selectPartFun('createTime')">
                                12/8/2022 7:58:11 AM
                            </div>
                        </div>
                        <div v-if="server.showPart" style="text-align: right" :style="setFontSize(server.size_1_0, server)" :class="activeFun(server)" @click="selectPartFun('server')">
                            Server: TomTom
                        </div>
                    </div>
                    <div v-if="tableInfo.table || tableInfo.customers">
                        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div :style="setFontSize(tableInfo.size_2_0, tableInfo)" class="font-weight-bolder text-center" :class="activeFun(tableInfo)" @click="selectPartFun('tableInfo')">
                            <span v-if="tableInfo.table && tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">桌台号 - 顾客数:1</span>
                                <span v-else>TableS2 - Guests:1</span>
                            </span>
                            <span v-if="tableInfo.table && !tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">桌台号</span>
                                <span v-else>TableS2</span>
                            </span>
                            <span v-if="!tableInfo.table && tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">顾客数:1</span>
                                <span v-else>Guests:1</span>
                            </span>
                        </div>
                    </div>
                    <div v-if="deviceName.showPart" class="font-weight-bolder">
                        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div class="d-flex justify-content-center" :class="activeFun(deviceName)" @click="selectPartFun('deviceName')" :style="setFontSize(deviceName.size_1_0, deviceName)">
                            Kiosk(8888)
                        </div>
                    </div>
                </div>

                <svg v-if="orderLineShow" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div v-if="tranId.showPart || tranTime.showPart || tranPayMethod.showPart" :class="activeFun(tranId)" @click="selectPartFun('tranId')">
                    <div class="d-flex justify-content-between" v-if="tranId.showPart">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(tranId[`size_1_${zh_hans_id}`], tranId)">交易ID</span>
                            <span v-if="english || diy || es" :style="setFontSize(tranId[`size_1_${expense_diy_id}`], tranId)">AID</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(tranId[`size_1_${expense_diy_id}`], tranId)">AID</span>
                            <span v-if="zhHans" :style="setFontSize(tranId[`size_1_${zh_hans_id}`], tranId)">交易ID</span>
                        </div>
                        <div :style="setFontSize(tranId.size_1_0, tranId)">A000000031010</div>
                    </div>
                    <div class="d-flex justify-content-between" v-if="tranTime.showPart">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(tranTime[`size_1_${zh_hans_id}`], tranTime)">交易时间</span>
                            <span v-if="english || diy || es" :style="setFontSize(tranTime[`size_1_${expense_diy_id}`], tranTime)">Trans Time</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(tranTime[`size_1_${expense_diy_id}`], tranTime)">Trans Time</span>
                            <span v-if="zhHans" :style="setFontSize(tranTime[`size_1_${zh_hans_id}`], tranTime)">交易时间</span>
                        </div>
                        <div :style="setFontSize(tranTime.size_1_0, tranTime)">09/25/2024 10:37 AM</div>
                    </div>
                    <div class="d-flex justify-content-between" v-if="tranPayMethod.showPart">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(tranPayMethod[`size_1_${zh_hans_id}`], tranPayMethod)">支付方式</span>
                            <span v-if="english || diy || es" :style="setFontSize(tranPayMethod[`size_1_${expense_diy_id}`], tranPayMethod)">Payment Method</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(tranPayMethod[`size_1_${expense_diy_id}`], tranPayMethod)">Payment Method</span>
                            <span v-if="zhHans" :style="setFontSize(tranPayMethod[`size_1_${zh_hans_id}`], tranPayMethod)">支付方式</span>
                        </div>
                        <div :style="setFontSize(tranPayMethod.size_1_0, tranPayMethod)">Card</div>
                    </div>
                    <svg v-if="tranAmount.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div v-if="tranAmount.showPart" :class="activeFun(tranAmount)" @click="selectPartFun('tranAmount')">
                    <div v-if="tranAmount.showPart">
                        <div class="font-weight-bolder">
                            <div v-if="defaultLangCode === 'zh_hans'" class="d-flex">
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">刷卡信息</div>
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">Card details</div>
                            </div>
                            <div v-else class="d-flex">
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">Card details</div>
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">刷卡信息</div>
                            </div>
                        </div>
                        <div>
                            <div v-if="defaultLangCode === 'zh_hans'" class="d-flex">
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">卡号</div>
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">Card #</div>
                                <div class="align-content-center">:****8797</div>
                            </div>
                            <div v-else class="d-flex">
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">Card #</div>
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">卡号</div>
                                <div class="align-content-center" :style="setFontSize(tranAmount.size_1_0, tranAmount)">:****8797</div>
                            </div>
                        </div>
                        <div>
                            <div v-if="defaultLangCode === 'zh_hans'" class="d-flex">
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">授权码</div>
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">AuthCode</div>
                                <div class="align-content-center" :style="setFontSize(tranAmount.size_1_0, tranAmount)">: 02455R</div>
                            </div>
                            <div v-else class="d-flex">
                                <div v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)" class="align-content-center">AuthCode</div>
                                <div v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)" class="align-content-center">授权码</div>
                                <div class="align-content-center" :style="setFontSize(tranAmount.size_1_0, tranAmount)">: 02455R</div>
                            </div>
                        </div>
                    </div>
                    <svg v-if="tranAmount.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                    <div class="d-flex justify-content-between font-weight-bolder">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)">总金额</span>
                            <span v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)">Amount</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(tranAmount[`size_1_${expense_diy_id}`], tranAmount)">Amount</span>
                            <span v-if="zhHans" :style="setFontSize(tranAmount[`size_1_${zh_hans_id}`], tranAmount)">总金额</span>
                        </div>
                        <div :style="setFontSize(tranAmount.size_1_0, tranAmount)">$50.00</div>
                    </div>
                </div>
                <svg v-if="!tipInfo.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div v-if="tipInfo.showPart" :class="activeFun(tipInfo)" @click="selectPartFun('tipInfo')">
                    <div class="tips-wrp">
                        <div class="label" :style="setFontSize(tipInfo.size_1_0, tipInfo)">ADD TIPS</div>
                        <div>
                            <div class="d-flex justify-content-center" :style="setFontSize(tipInfo.size_1_0, tipInfo)">
                                <div class="w-50 pr-8 d-flex justify-content-end align-items-center">
                                    <div class="check-wrp" :style="setCheckBoxStyle(tipInfo.size_1_0)"></div>
                                    <div>18% Tip: $20</div>
                                </div>
                                <div class="w-50 pl-8">Total: $60.00</div>
                            </div>
                            <div class="d-flex justify-content-center" :style="setFontSize(tipInfo.size_1_0, tipInfo)">
                                <div class="w-50 pr-8 d-flex justify-content-end align-items-center">
                                    <div class="check-wrp" :style="setCheckBoxStyle(tipInfo.size_1_0)"></div>
                                    <div>20% Tip: $26</div>
                                </div>
                                <div class="w-50 pl-8">Total: $66.00</div>
                            </div>
                            <div class="d-flex justify-content-center" :style="setFontSize(tipInfo.size_1_0, tipInfo)">
                                <div class="w-50 pr-8 d-flex justify-content-end align-items-center">
                                    <div class="check-wrp" :style="setCheckBoxStyle(tipInfo.size_1_0)"></div>
                                    <div>22% Tip: $30</div>
                                </div>
                                <div class="w-50 pl-8">Total: $70.00</div>
                            </div>
                            <div class="d-flex justify-content-center mb-20">
                                <div class="w-50 pr-8 d-flex flex-column align-items-end" :style="setFontSize(tipInfo.size_1_0, tipInfo)">
                                    <div class="d-flex align-items-center">
                                        <div class="check-wrp" :style="setCheckBoxStyle(tipInfo.size_1_0)"></div>
                                        <div>___________</div>
                                    </div>
                                    <div class="font-weight-bolder pr-32">TIPS</div>
                                </div>
                                <div class="w-50 pl-8 d-flex flex-column" :style="setFontSize(tipInfo.size_1_0, tipInfo)">
                                    <div>__________</div>
                                    <div class="font-weight-bolder pl-20">TOTAL</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div v-if="signatureArea.showPart" :class="activeFun(signatureArea)" @click="selectPartFun('signatureArea')">
                    <div class="w-100 d-flex justify-content-center mb-28">
                        <span class="font-weight-bolder mt-24">X:____________________________</span>
                    </div>
                    <div class="w-100 text-center mb-28" :style="setFontSize(signatureArea.size_1_0, signatureArea)">I AGREE TO PAY THE ABOVE TOTAL AMOUNT ACCORDING TO CARD ISSUER AGREEMENT.</div>
                </div>

                <div class="footer-wrp" :class="activeFun(footer)" @click="selectPartFun('footer')">
                    <div class="instructions" :style="setFontSize(footer.size_1_0, footer)" v-show="footer.bottomText">
                        {{ footer.bottomTextInstructions }}
                    </div>
                    <div class="w-100 d-flex align-items-center" v-if="footer.tradingType">
                        <svg xmlns="http://www.w3.org/2000/svg" width="35%" height="2" viewBox="0 0 160 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div class="type-wrp" :style="setFontSize(footer.size_4_0, footer)">
                            <span>PAID</span>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="35%" height="2" viewBox="0 0 160 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                    </div>
                    <div class="link-text" :style="setFontSize(footer.size_1_0, footer)">
                        <span v-show="footer.merchantCopy">
                            <span>Merchant Copy</span>
                        </span>
                        <span v-show="footer.customerCopy && !footer.merchantCopy">
                            <span>Customer Copy</span>
                        </span>
                    </div>
                    <div class="printed-text" :style="setFontSize(footer.size_1_0, footer)" v-if="footer.printerTime || footer.printerName">
                        <span>PRINTED:</span>
                        <span v-if="footer.printerTime">{{ Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'MM/DD/YYYY hh:mm a' }) }}</span>
                        <span v-if="footer.printerName">term</span>
                    </div>
                </div>
                <div :style="`height: ${other.bottomBlank * 20}px`"></div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { transactionTicket } from '@/dictionary/template/transactionTicket';
import Draggable from 'vuedraggable';

export default {
    components: {
        Draggable
    },
    data() {
        return {
            curPart: null,
            ticketConfig: transactionTicket(),
            //默认语言的id
            defaultLangId: null,
            //默认语言的code
            defaultLangCode: null,
            oldSliderVal: 50,
            //多语言模块
            langKeyList: ['order']
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['language', 'sliderValue', 'submitParams', 'schemeDetail', 'orderTypeLanguage', 'lineSpacing', 'ticketLanguage']),
        other() {
            return this.ticketConfig.other;
        },
        merchant() {
            return this.ticketConfig.merchant;
        },
        order() {
            return this.ticketConfig.order;
        },
        channel() {
            return this.ticketConfig.channel;
        },
        createTime() {
            return this.ticketConfig.createTime;
        },
        server() {
            return this.ticketConfig.server;
        },
        orderSort() {
            return this.ticketConfig.orderSort;
        },
        orderType() {
            return this.ticketConfig.orderType;
        },
        ticketNum() {
            return this.ticketConfig.ticketNum;
        },
        tableInfo() {
            return this.ticketConfig.tableInfo;
        },
        deviceName() {
            return this.ticketConfig.deviceName;
        },
        footer() {
            return this.ticketConfig.footer;
        },
        tranId() {
            return this.ticketConfig.tranId;
        },
        tranTime() {
            return this.ticketConfig.tranTime;
        },
        tranPayMethod() {
            return this.ticketConfig.tranPayMethod;
        },
        tranAmount() {
            return this.ticketConfig.tranAmount;
        },
        tipInfo() {
            return this.ticketConfig.tipInfo;
        },
        extraTip() {
            return this.ticketConfig.extraTip;
        },
        signatureArea() {
            return this.ticketConfig.signatureArea;
        },
        enDiyLanguageList() {
            return this.ticketLanguage?.filter((item) => ['diy', 'en'].includes(item.code));
        },
        selectLanguageList() {
            return this.ticketLanguage?.filter((item) => item.id !== 0) || [];
        },
        en_id() {
            let obj = this.ticketLanguage.find((item) => item.code === 'en');
            return obj ? obj.id : 0;
        },
        zh_hans_id() {
            let obj = this.ticketLanguage.find((item) => item.code === 'zh_hans');
            return obj ? obj.id : 0;
        },
        expense_diy_id() {
            let obj = this.ticketLanguage.find((item) => item.code === 'diy');
            return this.en_id ? this.en_id : obj ? obj.id : 0;
        },
        orderLineShow() {
            return this.order.showPart && (this.tranId.showPart || this.tranTime.showPart || this.tranPayMethod.showPart || this.tranAmount.showPart);
        },
        english() {
            let obj = this.selectLanguageList.find((item) => item.code === 'en');
            return Boolean(obj);
        },
        zhHans() {
            let obj = this.selectLanguageList.find((item) => item.code === 'zh_hans');
            return Boolean(obj);
        },
        //西班牙语言
        es() {
            let obj = this.selectLanguageList.find((item) => item.code === 'es');
            return Boolean(obj);
        },
        diy() {
            let obj = this.selectLanguageList.find((item) => item.code === 'diy');
            return Boolean(obj);
        },
        merchantLogo() {
            return this.merchantDetail?.logo || require('@/assets/images/logo/ticket_merchant_default_logo.png');
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (newVal.ticketConfig) {
                    this.ticketConfig = JSON.parse(JSON.stringify(newVal.ticketConfig));
                    //全局的字号大小的滑块
                    if (this.ticketConfig?.other) {
                        let sliderVal = this.ticketConfig?.other?.slider_0 || this.ticketConfig?.other?.slider_all;
                        this.$store.commit('printer/SET_SLIDER_VALUE', sliderVal);
                    }
                    this.setLangSizeFun();
                }

                this.$store.commit('printer/SUBMIT_PARAMS', {
                    ticketConfig: this.ticketConfig
                });
            },
            immediate: true
        },
        ticketConfig: {
            handler(newVal) {
                //将配置赋值到submitParams
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    ticketConfig: newVal
                });
            },
            deep: true
        },
        lineSpacing(newVal) {
            if (this.curPart?.type) {
                this.$set(this.ticketConfig[this.curPart.type], 'lineSpacing', newVal);
                //设置滑块的值(tranId跟tranTime,tranPayMethod是同步的)
                if (this.curPart.type === 'tranId') {
                    this.$set(this.ticketConfig.tranTime, 'lineSpacing', newVal);
                    this.$set(this.ticketConfig.tranPayMethod, 'lineSpacing', newVal);
                }
            }
        }
    },
    mounted() {
        this.$bus.$on('updateTicketConfig', (type, config) => {
            for (let key in config) {
                this.$set(this.ticketConfig[type], key, config[key]);
            }
        });
        this.$bus.$on('updateTicketLanguage', this.updateTicketLanguage);
        this.$bus.$on('sliderChangeFun', this.sliderChangeFun);
        this.$bus.$on('langSelectFun', this.langSelectFun);
    },
    beforeDestroy() {
        this.$bus.$off('updateTicketLanguage', this.updateTicketLanguage);
        this.$bus.$off('sliderChangeFun', this.sliderChangeFun);
        this.$bus.$off('updateTicketConfig');
        this.$bus.$off('langSelectFun', this.langSelectFun);
    },
    methods: {
        updateTicketLanguage(val) {
            if (!val.length) {
                return;
            }
            let list = val.map((item) => {
                item.code = item.code.replaceAll('-', '_');
                return item;
            });
            this.defaultLangId = val[0]?.id;
            this.defaultLangCode = val[0].code;
            //设置语言
            let languageList = [
                {
                    id: 0,
                    code: 'all',
                    name: this.$t('allLang')
                },
                ...list
            ];
            //设置选中多语言
            this.$store.commit('printer/SET_TICKET_LANGUAGE', languageList);
            this.$store.commit('printer/SET_LANGUAGE', this.ticketLanguage[0]);

            this.setLangSizeFun();
        },
        activeFun(val) {
            return val.type === this.curPart?.type ? 'part-active' : '';
        },
        setFontSize(val, config) {
            let space = null;
            if (config?.hasOwnProperty('lineSpacing')) {
                space = (val * (Number(config.lineSpacing) / 6 + 1.2)).toFixed(2);
            }
            space = space || val * 1.7;
            return `font-size: ${Number(val).toFixed(2)}px; line-height: ${space}px;`;
        },
        selectPartFun(type) {
            const { language } = this;
            //锚点定位
            this.$bus.$emit('setScrollPosition', type);

            //需要处理多语言的模块
            this.curPart = this.ticketConfig[type];
            this.$store.commit('printer/SET_SLIDER_VALUE', this.curPart[`slider_${language.id}`]);
            this.oldSliderVal = this.curPart[`slider_${language.id}`];
            //设置行间距
            if (this.ticketConfig[type]) {
                this.$store.commit('printer/SET_LINE_SPACING', this.ticketConfig[type]?.lineSpacing);
            }
            this.setDefaultSizeFun(type, this.curPart);
        },
        setDefaultSizeFun(type, curPart) {
            const { language } = this;
            curPart = curPart || this.curPart;
            if (language?.code !== 'all' || !this.langKeyList.includes(type)) {
                if (curPart.size_1_0 && curPart[`size_1_${language.id}`]) {
                    this.$set(this.ticketConfig[type], `default_size_1_${language.id}`, curPart[`size_1_${language.id}`]);
                }
                if (curPart.size_2_0 && curPart[`size_2_${language.id}`]) {
                    this.$set(this.ticketConfig[type], `default_size_2_${language.id}`, curPart[`size_2_${language.id}`]);
                }
            } else {
                this.ticketLanguage.map((item) => {
                    if (curPart.size_1_0 && curPart[`size_1_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_1_${item.id}`, curPart[`size_1_${item.id}`]);
                    }
                    if (curPart.size_2_0 && curPart[`size_2_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_2_${item.id}`, curPart[`size_2_${item.id}`]);
                    }
                });
            }
        },
        sliderChangeFun(val) {
            const { curPart } = this;
            let changeVal = ((Number(val) - Number(this.oldSliderVal)) / 100 + 1).toFixed(2);
            if (curPart) {
                //设置滑块的值
                this.$set(this.ticketConfig[curPart.type], `slider_${this.language.id}`, val);
                if (curPart.type === 'tranId') {
                    //设置滑块的值(tranId跟tranTime,tranPayMethod是同步的)
                    this.$set(this.ticketConfig.tranTime, `slider_${this.language.id}`, val);
                    this.partSizeChange(val, changeVal, this.ticketConfig.tranTime);
                    this.$set(this.ticketConfig.tranPayMethod, `slider_${this.language.id}`, val);
                    this.partSizeChange(val, changeVal, this.ticketConfig.tranPayMethod);
                }
                this.partSizeChange(val, changeVal);
            } else {
                this.ticketConfig.other[`slider_${this.language.id}`] = val;
                for (let type in this.ticketConfig) {
                    if (type !== 'other') {
                        this.partSizeChange(val, changeVal, this.ticketConfig[type]);
                    }
                }
            }
        },
        partSizeChange(val, changeVal, curPart) {
            const { language } = this;
            curPart = curPart || this.curPart;
            //需要处理多语言的模块
            if (language?.code === 'all') {
                if (curPart.size_1_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_1_0', Number((curPart.default_size_1_0 * changeVal).toFixed(2)));
                }
                if (curPart.size_2_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_2_0', Number((curPart.default_size_2_0 * changeVal).toFixed(2)));
                }
                //footer模块中有size_4_0
                if (curPart.size_4_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_4_0', Number((curPart.default_size_4_0 * changeVal).toFixed(2)));
                }
                this.selectLanguageList?.map((item) => {
                    if (this.ticketConfig[curPart.type][`size_1_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_1_${item.id}`, Number((curPart[`default_size_1_${item.id}`] * changeVal).toFixed(2)));
                    }
                    if (this.ticketConfig[curPart.type][`size_2_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_2_${item.id}`, Number((curPart[`default_size_2_${item.id}`] * changeVal).toFixed(2)));
                    }
                });
            } else {
                //diy===en
                if (curPart.size_1_0) {
                    this.$set(this.ticketConfig[curPart.type], `size_1_${language.id}`, Number((curPart[`default_size_1_${language.id}`] * changeVal).toFixed(2)));
                }
                if (curPart.size_2_0) {
                    this.$set(this.ticketConfig[curPart.type], `size_2_${language.id}`, Number((curPart[`default_size_2_${language.id}`] * changeVal).toFixed(2)));
                }
                if (curPart.size_4_0) {
                    this.$set(this.ticketConfig[curPart.type], `size_4_${language.id}`, Number((curPart[`default_size_4_${language.id}`] * changeVal).toFixed(2)));
                }
            }
        },
        setLangSizeFun() {
            //需要多语言的模块
            const LANGUAGE_LIST = ['order', 'tranAmount', 'channel'];
            for (let key in this.ticketConfig) {
                this.selectLanguageList.map((item) => {
                    if (key !== 'other' && !this.ticketConfig[key][`slider_${item.id}`]) {
                        this.ticketConfig[key][`slider_${item.id}`] = 50;
                    }
                    //初始化语言对应的字号
                    if (LANGUAGE_LIST.includes(key)) {
                        //是否有size_1_0, 有的话就进行多语言处理
                        if (this.ticketConfig[key].size_1_0) {
                            this.$set(this.ticketConfig[key], `size_1_${item.id}`, this.ticketConfig[key].size_1_0);
                        }
                        if (this.ticketConfig[key].size_2_0) {
                            this.$set(this.ticketConfig[key], `size_2_${item.id}`, this.ticketConfig[key].size_2_0);
                        }
                        if (this.ticketConfig[key].default_size_1_0) {
                            this.$set(this.ticketConfig[key], `default_size_1_${item.id}`, this.ticketConfig[key].default_size_1_0);
                        }
                        if (this.ticketConfig[key].default_size_2_0) {
                            this.$set(this.ticketConfig[key], `default_size_2_${item.id}`, this.ticketConfig[key].default_size_2_0);
                        }
                    }
                });
            }
        },
        langSelectFun(val) {
            if (this.curPart) {
                this.selectPartFun(this.curPart.type);
                //设置滑块
                this.$store.commit('printer/SET_SLIDER_VALUE', this.curPart[`slider_${val.id}`]);
                this.setDefaultSizeFun(this.curPart.type, this.curPart);
            } else {
                let sliderVal = this.ticketConfig.other[`slider_${val.id}`] || 50;
                this.$store.commit('printer/SET_SLIDER_VALUE', sliderVal);
                for (let type in this.ticketConfig) {
                    if (type !== 'other') {
                        this.setDefaultSizeFun(type, this.ticketConfig[type]);
                    }
                }
            }
        },
        clickContainerElement() {
            this.curPart = null;
            let sliderVal = this.ticketConfig.other[`slider_${this.language.id}`];
            this.$store.commit('printer/SET_SLIDER_VALUE', sliderVal);
            this.oldSliderVal = sliderVal;
            for (let type in this.ticketConfig) {
                if (type !== 'other') {
                    this.setDefaultSizeFun(type, this.ticketConfig[type]);
                }
            }
        },
        setCheckBoxStyle(size) {
            return `width: ${size}px;height: ${size}px;`;
        }
    }
};
</script>

<style lang="scss" scoped>
.ticket {
    width: 440px;
    line-height: 1;

    &--slider {
        width: 100%;
        height: 30px;
    }

    &-instructions {
        font-size: 16px;
        color: #999999;
    }
}

.canvas {
    width: 100%;
    padding-left: 30px;
    padding-right: 30px;
    box-sizing: border-box;
    background-color: #fafafa;
    font-family: DIN-Regular;
    color: #333333;

    &--merchant {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        border: 2px solid #fafafa;

        &-logo {
            width: 110px;
            height: 101px;
        }

        &-name {
            font-size: 28px;
            font-weight: bold;
            font-family: DIN-Bold;
            text-align: center;
        }

        &-text {
            text-align: center;
            color: #999999;
            font-size: 16px;
            font-weight: 500;
        }
    }
    .tips-wrp {
        width: 100%;
        height: fit-content;
        margin-top: 4px;
        border: 1px solid #dedede;
        .label {
            width: 100%;
            height: fit-content;
            padding: 8px 0;
            background-color: #000000;
            display: flex;
            justify-content: center;
            color: #ffffff;
            margin-bottom: 8px;
            font-weight: bolder;
        }
        .check-wrp {
            border: 1px solid #cccccc;
            margin-right: 8px;
        }
        .check-active {
            width: 16px;
            height: 16px;
            border: 1px solid #2d78f5;
            background-color: #2d78f5;
            margin-right: 8px;
            font-size: 12px;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
        }
    }
    .footer-wrp {
        width: 100%;

        .instructions {
            width: 100%;
            font-size: 24px;
            font-weight: bold;
            text-align: center;
            line-height: normal;
            word-wrap: break-word;
        }
        .link-text {
            font-size: 20px;
            text-align: center;
            font-weight: bold;
            margin-top: 8px;
            line-height: 60px;
        }
        .type-wrp {
            display: inline-block;
            width: 30%;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
        }
        .printed-text {
            font-size: 16px;
            text-align: center;
            border: 2px solid #fafafa;
        }
    }
    .part-active {
        border: 2px solid #695aff;
        background-color: #ffffff;
    }
}
</style>
