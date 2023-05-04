<template>
  <!--基础信息-->
  <div class="default-card p-40">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">基础信息</div>
    <b-row>
      <b-col lg="3" md="12" sm="12">
        <b-form-group label="口味加料库名称">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <b-form-input placeholder="必填，口味加料库名称"/>
          </validation-provider>
        </b-form-group>
      </b-col>
    </b-row>
    <b-row>
      <b-col lg="3" md="12" sm="12">
        <b-form-group label="POS名称（按需填写）">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <b-form-input placeholder="POS上展示的名称"/>
          </validation-provider>
        </b-form-group>
      </b-col>
    </b-row>
    <b-row>
      <b-col lg="12" md="12" sm="12">
        <b-form-group label="POS按钮颜色">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <el-color-picker v-model="posBtnColor" popper-class="colorPicker"></el-color-picker>
          </validation-provider>
        </b-form-group>
      </b-col>
    </b-row>
  </div>
</template>

<script>

  export default {
    data() {
      return{
        posBtnColor: '#695AFF'
      }
    },
    methods: {
      imageUploadPreview() {

      },
      handleRemove() {

      }
    }
  }

</script>

<style lang="scss">
  .colorPicker{
    left: 324px !important;
  }
</style>
