/**
 *@author: Jarvan
 *@date: 2023-08-02 19:14:53
 *@description: 小票的逻辑
 *@param:
 */
import { mapState } from 'vuex';
import { kitchenTicket } from '@/dictionary/template/kitchenTicket';
export const kitchenLogic = {
    data() {
        return {
            defaultLangId: null,
            defaultLangCode: null,
            oldSliderVal: 50,
            curPart: null,
            //需要多语言的模块
            langKeyList: ['order', 'meal', 'expense', 'footer', 'pay', 'trading', 'totalItems', 'orderType', 'channel', 'ooOrderType', 'ooChannel']
        };
    },
    computed: {
        ...mapState('printer', ['ticketLanguage', 'language', 'sliderValue', 'lineSpacing']),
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
        ooOrderType() {
            return this.ticketConfig.ooOrderType;
        },
        ooChannel() {
            return this.ticketConfig.ooChannel;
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
        orderLocator() {
            return this.ticketConfig.orderLocator;
        },
        user() {
            return this.ticketConfig.user;
        },
        meal() {
            return this.ticketConfig.meal;
        },
        note() {
            return this.ticketConfig.note;
        },
        expense() {
            return this.ticketConfig.expense;
        },
        pay() {
            return this.ticketConfig.pay;
        },
        tipSuggestions() {
            return this.ticketConfig.tipSuggestions;
        },
        trading() {
            return this.ticketConfig.trading;
        },
        totalItems() {
            return this.ticketConfig.totalItems;
        },
        footer() {
            return this.ticketConfig.footer;
        },
        review() {
            return this.ticketConfig.review;
        },
        printName() {
            return this.ticketConfig.printName || {};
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
        selectLanguageList() {
            return this.ticketLanguage?.filter((item) => item.id !== 0) || [];
        },
        enDiyLanguageList() {
            return this.ticketLanguage?.filter((item) => ['diy', 'en'].includes(item.code));
        },
        mealNameList() {
            return this.selectLanguageList.map((item) => {
                return {
                    ...item,
                    mealName: item.code === 'zh_hans' ? '热白巧克力摩卡' : 'Hot Chocolate Mocha',
                    specName: item.code === 'zh_hans' ? '大份' : 'Large'
                };
            });
        },
        soyMilkList() {
            return this.selectLanguageList.map((item) => {
                return {
                    ...item,
                    specName: item.code === 'zh_hans' ? '豆浆' : 'soy milk'
                };
            });
        },
        coffeeJelly() {
            return this.selectLanguageList.map((item) => {
                return {
                    ...item,
                    specName: item.code === 'zh_hans' ? '咖啡冻' : 'coffee jelly',
                    specialRequirements: 'Special Request'
                };
            });
        }
    },
    watch: {
        lineSpacing(newVal) {
            if (this.curPart?.type) {
                this.$set(this.ticketConfig[this.curPart.type], 'lineSpacing', newVal);
            }
        }
    },
    mounted() {
        this.$bus.$on('updateTicketConfig', (type, config) => {
            if (type === 'meal') {
                //Modifier样式1
                if (config?.modifierStyles === 1) {
                    //口味加料的字号大小要跟餐品一致
                    for (let key in this.ticketConfig.meal) {
                        if (key.includes('size_1_')) {
                            this.$set(this.ticketConfig.meal, key, this.ticketConfig.meal.size_2_0);
                        }
                    }
                } else if (config?.modifierStyles === 0) {
                    //初始化口味加料的字号
                    let mealOption = kitchenTicket().meal;
                    for (let key in this.ticketConfig.meal) {
                        if (key.includes('size_1_')) {
                            this.$set(this.ticketConfig.meal, key, mealOption.size_1_0);
                        }
                    }
                }
            }
            for (let key in config) {
                this.$set(this.ticketConfig[type], key, config[key]);
            }
        });

        this.$bus.$on('updateTicketLanguage', this.updateTicketLanguage);
        this.$bus.$on('langSelectFun', this.langSelectFun);
        this.$bus.$on('sliderChangeFun', this.sliderChangeFun);
    },
    beforeDestroy() {
        this.$bus.$off('updateTicketConfig');
        this.$bus.$off('updateTicketLanguage');
        this.$bus.$off('langSelectFun', this.langSelectFun);
        this.$bus.$off('sliderChangeFun', this.sliderChangeFun);
    },
    methods: {
        setFontSize(val, config) {
            let space = null;
            if (config?.hasOwnProperty('lineSpacing')) {
                space = (val * (Number(config.lineSpacing) / 6 + 1.2)).toFixed(2);
            }
            space = space || val * 1.7;
            return `font-size: ${Number(val).toFixed(2)}px; line-height: ${space}px;`;
        },
        activeFun(val) {
            return val.type === this.curPart?.type ? 'part-active' : '';
        },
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
        setLangSizeFun() {
            let initOptions = kitchenTicket();
            for (let key in this.ticketConfig) {
                this.selectLanguageList.map((item) => {
                    if (key !== 'other' && !this.ticketConfig[key][`slider_${item.id}`]) {
                        this.ticketConfig[key][`slider_${item.id}`] = 50;
                    }
                    if (key === 'expense' && ['diy', 'en'].includes(item.code)) {
                        let langCode = item.code === 'en' ? 'diy' : 'en';

                        let obj = this.selectLanguageList.find((diy) => diy.code === langCode);
                        if (!this.ticketConfig[key][`size_1_${item.id}`]) {
                            this.$set(this.ticketConfig[key], `size_1_${item.id}`, obj ? this.ticketConfig[key][`size_1_${obj.id}`] : 16);
                        }
                        if (!this.ticketConfig[key][`size_2_${item.id}`]) {
                            this.$set(this.ticketConfig[key], `size_2_${item.id}`, obj ? this.ticketConfig[key][`size_2_${obj.id}`] : 20);
                        }
                        if (!this.ticketConfig[key][`default_size_1_${item.id}`]) {
                            this.$set(this.ticketConfig[key], `default_size_1_${item.id}`, obj ? this.ticketConfig[key][`default_size_1_${obj.id}`] : 16);
                        }
                        if (!this.ticketConfig[key][`default_size_2_${item.id}`]) {
                            this.$set(this.ticketConfig[key], `default_size_2_${item.id}`, obj ? this.ticketConfig[key][`default_size_2_${obj.id}`] : 20);
                        }
                        if (obj) {
                            let diySize = this.ticketConfig[key][`slider_${obj.id}`];
                            this.$set(this.ticketConfig[key], `slider_${item.id}`, diySize || 50);
                        }
                    } else if (['order', 'meal', 'expense', 'footer', 'pay', 'totalItems', 'orderType', 'channel', 'footer', 'ooOrderType', 'ooChannel'].includes(key)) {
                        if (!this.ticketConfig[key][`size_1_${item.id}`] && initOptions[key].size_1_0) {
                            this.$set(this.ticketConfig[key], `size_1_${item.id}`, initOptions[key].size_1_0);
                        }
                        if (!this.ticketConfig[key][`size_2_${item.id}`] && initOptions[key].size_2_0) {
                            this.$set(this.ticketConfig[key], `size_2_${item.id}`, initOptions[key].size_2_0);
                        }
                        if (!this.ticketConfig[key][`size_3_${item.id}`] && initOptions[key].size_3_0) {
                            this.$set(this.ticketConfig[key], `size_3_${item.id}`, initOptions[key].size_3_0);
                        }
                        if (!this.ticketConfig[key][`size_4_${item.id}`] && initOptions[key].size_4_0) {
                            this.$set(this.ticketConfig[key], `size_4_${item.id}`, initOptions[key].size_4_0);
                        }
                        if (!this.ticketConfig[key][`default_size_1_${item.id}`] && initOptions[key].default_size_1_0) {
                            this.$set(this.ticketConfig[key], `default_size_1_${item.id}`, initOptions[key].default_size_1_0);
                        }
                        if (!this.ticketConfig[key][`default_size_2_${item.id}`] && initOptions[key].default_size_2_0) {
                            this.$set(this.ticketConfig[key], `default_size_2_${item.id}`, initOptions[key].default_size_2_0);
                        }
                        if (!this.ticketConfig[key][`default_size_3_${item.id}`] && initOptions[key].default_size_3_0) {
                            this.$set(this.ticketConfig[key], `default_size_3_${item.id}`, initOptions[key].default_size_3_0);
                        }
                        if (!this.ticketConfig[key][`default_size_4_${item.id}`] && initOptions[key].default_size_4_0) {
                            this.$set(this.ticketConfig[key], `default_size_4_${item.id}`, initOptions[key].default_size_4_0);
                        }
                    }
                });
            }
        },
        langSelectFun(val) {
            if (this.curPart) {
                this.selectPartFun(this.curPart.type);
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
        selectPartFun(type) {
            const { language } = this;
            //锚点定位
            this.$bus.$emit('setScrollPosition', type);
            if (type === 'meal.note') {
                if (language?.code === 'all') {
                    this.ticketConfig.meal.default_note_size = this.ticketConfig.meal.note_size;
                    this.$store.commit('printer/SET_SLIDER_VALUE', this.ticketConfig.meal[`slider_note_0`]);
                    this.oldSliderVal = this.ticketConfig.meal[`slider_note_0`];
                }
                this.curPart = {
                    ...this.ticketConfig.meal,
                    type
                };
                this.$store.commit('printer/SET_SLIDER_VALUE', this.ticketConfig.meal[`slider_note_0`]);
                return;
            }

            //需要处理多语言的模块
            this.curPart = this.ticketConfig[type];

            this.$store.commit('printer/SET_SLIDER_VALUE', this.ticketConfig[type][`slider_${language.id}`]);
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
                if (curPart.size_3_0 && curPart[`size_3_${language.id}`]) {
                    this.$set(this.ticketConfig[type], `default_size_3_${language.id}`, curPart[`size_3_${language.id}`]);
                }
                //footer中的就餐方式需要多语言
                if (curPart.size_4_0 && curPart[`size_4_${language.id}`]) {
                    this.$set(this.ticketConfig[type], `default_size_4_${language.id}`, curPart[`size_4_${language.id}`]);
                }
            } else {
                this.ticketLanguage.map((item) => {
                    if (curPart.size_1_0 && curPart[`size_1_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_1_${item.id}`, curPart[`size_1_${item.id}`]);
                    }
                    if (curPart.size_2_0 && curPart[`size_2_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_2_${item.id}`, curPart[`size_2_${item.id}`]);
                    }
                    if (curPart.size_3_0 && curPart[`size_3_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_3_${item.id}`, curPart[`size_3_${item.id}`]);
                    }
                    //footer中的就餐方式需要多语言
                    if (curPart.size_4_0 && curPart[`size_4_${item.id}`]) {
                        this.$set(this.ticketConfig[type], `default_size_4_${item.id}`, curPart[`size_4_${item.id}`]);
                    }
                });
                if (curPart.note_size) {
                    this.$set(this.ticketConfig.meal, 'default_note_size', curPart.note_size);
                }
            }
        },
        sliderChangeFun(val) {
            const { curPart, language } = this;
            let changeVal = ((Number(val) - Number(this.oldSliderVal)) / 100 + 1).toFixed(2);
            if (curPart) {
                if (curPart.type === 'meal.note') {
                    this.partSizeChange(val, changeVal);
                    return;
                }
                //expense模块diy===en
                if (curPart.type === 'expense' && ['diy', 'en'].includes(language.code)) {
                    this.enDiyLanguageList.map((item) => {
                        this.ticketConfig[curPart.type][`slider_${item.id}`] = val;
                    });
                } else {
                    this.ticketConfig[curPart.type][`slider_${language.id}`] = val;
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
        changeMealNoteSizeFun(val, changeVal) {
            if (this.language?.code === 'all') {
                this.ticketConfig.meal.slider_note_0 = val;
                this.ticketConfig.meal.note_size = Number((this.curPart.default_note_size * changeVal).toFixed(2));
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
        partSizeChange(val, changeVal, curPart) {
            const { language } = this;
            curPart = curPart || this.curPart;
            if (curPart.type === 'meal.note') {
                this.changeMealNoteSizeFun(val, changeVal);
                return;
            }
            //需要处理多语言的模块
            if (language?.code === 'all') {
                if (curPart.size_1_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_1_0', Number((curPart.default_size_1_0 * changeVal).toFixed(2)));
                }
                if (curPart.size_2_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_2_0', Number((curPart.default_size_2_0 * changeVal).toFixed(2)));
                }
                if (curPart.size_3_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_3_0', Number((curPart.default_size_3_0 * changeVal).toFixed(2)));
                }
                //footer模块中有size_4_0
                if (curPart.size_4_0) {
                    this.$set(this.ticketConfig[curPart.type], 'size_4_0', Number((curPart.default_size_4_0 * changeVal).toFixed(2)));
                }
                if (curPart.note_size) {
                    this.$set(this.ticketConfig.meal, 'note_size', Number((curPart.default_note_size * changeVal).toFixed(2)));
                }

                if (!this.langKeyList.includes(curPart.type)) {
                    return;
                }
                this.selectLanguageList.map((item) => {
                    if (this.ticketConfig[curPart.type][`size_1_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_1_${item.id}`, Number((curPart[`default_size_1_${item.id}`] * changeVal).toFixed(2)));
                    }
                    if (this.ticketConfig[curPart.type][`size_2_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_2_${item.id}`, Number((curPart[`default_size_2_${item.id}`] * changeVal).toFixed(2)));
                    }
                    if (this.ticketConfig[curPart.type][`size_3_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_3_${item.id}`, Number((curPart[`default_size_3_${item.id}`] * changeVal).toFixed(2)));
                    }
                    //footer模块中有size_4_0多语言
                    if (this.ticketConfig[curPart.type][`size_4_${item.id}`]) {
                        this.$set(this.ticketConfig[curPart.type], `size_4_${item.id}`, Number((curPart[`default_size_4_${item.id}`] * changeVal).toFixed(2)));
                    }
                    if (curPart.note_size) {
                        this.$set(this.ticketConfig.meal, 'note_size', Number((curPart.default_note_size * changeVal).toFixed(2)));
                    }
                });
            } else {
                if (!this.langKeyList.includes(curPart.type)) {
                    return;
                }
                //diy===en
                if (curPart.type === 'expense' && ['diy', 'en'].includes(language.code)) {
                    this.enDiyLanguageList.map((item) => {
                        if (curPart.size_1_0) {
                            let s_result_1 = Number((curPart[`default_size_1_${item.id}`] * changeVal).toFixed(2));
                            this.$set(this.ticketConfig[curPart.type], `size_1_${item.id}`, s_result_1);
                            if (item.id !== this.expense_diy_id) {
                                this.$set(this.ticketConfig[curPart.type], `size_1_${this.expense_diy_id}`, s_result_1);
                            }
                        }
                        if (curPart.size_2_0) {
                            let s_result_2 = Number((curPart[`default_size_2_${item.id}`] * changeVal).toFixed(2));
                            this.$set(this.ticketConfig[curPart.type], `size_2_${item.id}`, s_result_2);
                            if (item.id !== this.expense_diy_id) {
                                this.$set(this.ticketConfig[curPart.type], `size_2_${this.expense_diy_id}`, s_result_2);
                            }
                        }
                    });
                } else {
                    if (curPart.size_1_0) {
                        this.$set(this.ticketConfig[curPart.type], `size_1_${language.id}`, Number((curPart[`default_size_1_${language.id}`] * changeVal).toFixed(2)));
                    }
                    if (curPart.size_2_0) {
                        this.$set(this.ticketConfig[curPart.type], `size_2_${language.id}`, Number((curPart[`default_size_2_${language.id}`] * changeVal).toFixed(2)));
                    }
                    if (curPart.size_3_0) {
                        this.$set(this.ticketConfig[curPart.type], `size_3_${language.id}`, Number((curPart[`default_size_3_${language.id}`] * changeVal).toFixed(2)));
                    }
                    if (curPart.size_4_0) {
                        this.$set(this.ticketConfig[curPart.type], `size_4_${language.id}`, Number((curPart[`default_size_4_${language.id}`] * changeVal).toFixed(2)));
                    }
                }
            }
        }
    }
};
