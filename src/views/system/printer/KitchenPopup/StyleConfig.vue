<template>
    <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" style="height: 72vh">
        <b-row class="m-0">
            <b-col lg="12" md="10" sm="12">
                <b-row>
                    <b-col lg="6" md="6" sm="12">
                        <b-form-group :label="$t('font')">
                            <v-select
                                v-model="font"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="fontOption"
                                :placeholder="$t('font')"
                                :clearable="false"
                                @input="fontChangeFun"
                            />
                        </b-form-group>
                    </b-col>
                </b-row>
                <Merchant mode="kitchen"></Merchant>
                <Contact class="mt-20" mode="kitchen"></Contact>
                <Meal class="mt-20" mode="kitchen"></Meal>
                <Order class="mt-20" mode="kitchen"></Order>
                <Footer class="mt-20" mode="kitchen"></Footer>
            </b-col>
        </b-row>
    </vue-perfect-scrollbar>
</template>

<script>
import Merchant from '../KitchenStyleConfig/Merchant';
import Contact from '../KitchenStyleConfig/Contact';
import Meal from '../KitchenStyleConfig/Meal';
import Order from '../KitchenStyleConfig/Order';
import Footer from '../KitchenStyleConfig/Footer';
import { fontOption } from '@/dictionary/printer';

export default {
    components: {
        Merchant,
        Contact,
        Meal,
        Order,
        Footer
    },
    data() {
        this.fontOption = fontOption;
        return {
            font: this.fontOption[0]
        };
    },
    methods: {
        fontChangeFun(val) {
            this.$bus.$emit('updateTicketConfig', 'other', {
                font: val.value
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
