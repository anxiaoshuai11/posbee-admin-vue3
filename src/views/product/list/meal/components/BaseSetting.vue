<template>
  <!--基础信息-->
  <div class="default-card p-40" id="mealBaseInfo">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">基础信息</div>
    <b-row>
      <b-col lg="3" md="12" sm="12">
        <b-form-group label="餐品名称">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <b-form-input placeholder="必填，客户看到的门店名称"/>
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
    <b-row>
      <b-col lg="12" md="12" sm="12">
        <b-form-group label="KDS颜色">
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
    <b-row>
      <b-col lg="12" md="12" sm="12">
        <b-form-group label="餐品图片">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <el-upload
              :limit="1"
              action="https://jsonplaceholder.typicode.com/posts/"
              list-type="picture-card"
              :on-preview="imageUploadPreview"
              :on-remove="handleRemove">
              <i class="el-icon-plus"></i>
            </el-upload>
          </validation-provider>
        </b-form-group>
        <div class="color999">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
      </b-col>
    </b-row>
    <b-row class="mt-20">
      <b-col lg="6" md="12" sm="12">
        <b-form-group label="餐品描述">
          <validation-provider
            #default="{ errors }"
            :name="$t('userName')"
            rules="required"
          >
            <b-form-textarea
              id="textarea-default"
              placeholder="餐品描述"
              rows="3"
            />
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
